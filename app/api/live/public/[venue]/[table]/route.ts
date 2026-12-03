import { NextRequest, NextResponse } from 'next/server';
import { loadPublicGuestPayload, resolvePublicTableContext } from '@/utils/live/server';
import { roundMoney, validateGuestOrderInput } from '@/utils/live/validate';

const guestBurst = new Map<string, number[]>();

function allowGuestRequest(key: string, maxPerMinute = 35): boolean {
  const now = Date.now();
  const windowStart = now - 60_000;
  const stamps = (guestBurst.get(key) || []).filter(t => t > windowStart);
  if (stamps.length >= maxPerMinute) {
    guestBurst.set(key, stamps);
    return false;
  }
  stamps.push(now);
  guestBurst.set(key, stamps);
  if (guestBurst.size > 5000) {
    guestBurst.clear();
  }
  return true;
}

function publicJson(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { 'Cache-Control': 'private, no-store' },
  });
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ venue: string; table: string }> },
) {
  try {
    const { venue, table } = await context.params;
    const payload = await loadPublicGuestPayload(venue, table);
    if (!payload) {
      return publicJson({ error: 'Table link is inactive or not found.' }, 404);
    }
    return publicJson(payload);
  } catch {
    return publicJson({ error: 'Could not load table menu.' }, 500);
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ venue: string; table: string }> },
) {
  try {
    const { venue, table } = await context.params;
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'guest';
    if (!allowGuestRequest(`${ip}:${venue}:${table}`)) {
      return publicJson({ error: 'Too many requests. Please wait a moment.' }, 429);
    }

    const ctx = await resolvePublicTableContext(venue, table);
    if (!ctx) {
      return publicJson({ error: 'Table link is inactive or not found.' }, 404);
    }

    const { admin, venueRow, tableRow, ownerId } = ctx;
    if (tableRow.status === 'blocked') {
      return publicJson({ error: 'This table is currently unavailable. Please speak to staff.' }, 409);
    }

    const body = await request.json();
    const action = body?.action;

    const getOrCreateActiveSession = async (guestCount = 2) => {
      const { data: existing } = await admin
        .from('live_sessions')
        .select('*')
        .eq('table_id', tableRow.id)
        .in('status', ['open', 'bill_requested', 'paid'])
        .maybeSingle();

      if (existing) return existing;

      const { data: created, error } = await admin
        .from('live_sessions')
        .insert({
          user_id: ownerId,
          venue_id: venueRow.id,
          table_id: tableRow.id,
          guest_count: guestCount,
          status: 'open',
        })
        .select('*')
        .single();

      if (error && error.code === '23505') {
        // Another guest at the same table opened the tab simultaneously.
        const { data: winner } = await admin
          .from('live_sessions')
          .select('*')
          .eq('table_id', tableRow.id)
          .in('status', ['open', 'bill_requested', 'paid'])
          .single();
        return winner;
      }

      if (error || !created) {
        throw new Error('Could not open table tab.');
      }
      return created;
    };

    if (action === 'place_order') {
      const input = validateGuestOrderInput(body);
      const dishIds = [...new Set(input.items.map(i => i.dish_id))];

      const [dishesRes, controlsRes] = await Promise.all([
        admin.from('kitchen_items').select('id, name, sale_price').eq('user_id', ownerId).in('id', dishIds),
        admin.from('live_menu_controls').select('dish_id, is_sold_out, is_visible').eq('user_id', ownerId).in('dish_id', dishIds),
      ]);

      const dishMap = new Map((dishesRes.data || []).map(d => [String(d.id), d]));
      const ctrlMap = new Map((controlsRes.data || []).map(c => [String(c.dish_id), c]));

      const resolvedItems = input.items.map(i => {
        const dish = dishMap.get(i.dish_id);
        if (!dish) throw new Error('One of your selected items is no longer on the menu.');
        const ctrl = ctrlMap.get(i.dish_id);
        if (ctrl && (ctrl.is_sold_out || ctrl.is_visible === false)) {
          throw new Error(`${String(dish.name)} is currently sold out.`);
        }
        const unitPrice = roundMoney(Number(dish.sale_price ?? 0));
        return {
          dish_id: String(dish.id),
          dish_name: String(dish.name),
          unit_price: unitPrice,
          quantity: i.quantity,
          line_total: roundMoney(unitPrice * i.quantity),
          notes: i.notes,
        };
      });

      const session = await getOrCreateActiveSession(input.guest_count);
      if (session.status === 'paid') {
        return publicJson({ error: 'This tab has already been paid. Ask staff to reopen the table.' }, 409);
      }

      const { data: prevOrders } = await admin
        .from('live_orders')
        .select('round_number')
        .eq('session_id', session.id)
        .order('round_number', { ascending: false })
        .limit(1);

      const nextRound = ((prevOrders?.[0]?.round_number as number | undefined) || 0) + 1;
      const subtotal = roundMoney(resolvedItems.reduce((sum, item) => sum + item.line_total, 0));

      const { data: order, error: orderErr } = await admin
        .from('live_orders')
        .insert({
          user_id: ownerId,
          venue_id: venueRow.id,
          table_id: tableRow.id,
          session_id: session.id,
          round_number: nextRound,
          guest_name: input.guest_name,
          customer_notes: input.customer_notes,
          status: 'pending',
          subtotal,
        })
        .select('id, order_number, round_number')
        .single();

      if (orderErr || !order) {
        return publicJson({ error: 'Could not send order to the kitchen.' }, 500);
      }

      const { error: itemsErr } = await admin.from('live_order_items').insert(
        resolvedItems.map(item => ({
          user_id: ownerId,
          order_id: order.id,
          ...item,
        })),
      );
      if (itemsErr) {
        await admin.from('live_orders').delete().eq('id', order.id);
        return publicJson({ error: 'Could not save order items.' }, 500);
      }

      // Ensure table is marked occupied and reopen bill status if guest adds another round
      await Promise.all([
        admin
          .from('live_tables')
          .update({ status: 'occupied', reserved_name: '', reserved_time: '' })
          .eq('id', tableRow.id),
        session.status === 'bill_requested'
          ? admin.from('live_sessions').update({ status: 'open' }).eq('id', session.id)
          : Promise.resolve(),
      ]);

      const updated = await loadPublicGuestPayload(venue, table);
      return publicJson({ ...updated, createdOrder: order }, 201);
    }

    if (action === 'call_waiter') {
      const session = await getOrCreateActiveSession(2);
      await Promise.all([
        admin
          .from('live_sessions')
          .update({
            waiter_called_at: new Date().toISOString(),
            waiter_ack_at: null,
            waiter_ack_note: '',
          })
          .eq('id', session.id),
        tableRow.status !== 'occupied'
          ? admin
              .from('live_tables')
              .update({ status: 'occupied', reserved_name: '', reserved_time: '' })
              .eq('id', tableRow.id)
          : Promise.resolve(),
      ]);

      const updated = await loadPublicGuestPayload(venue, table);
      return publicJson(updated);
    }

    if (action === 'request_bill') {
      const session = await getOrCreateActiveSession(2);
      if (session.status === 'paid') {
        const updated = await loadPublicGuestPayload(venue, table);
        return publicJson(updated);
      }
      await admin
        .from('live_sessions')
        .update({
          status: 'bill_requested',
          bill_requested_at: new Date().toISOString(),
        })
        .eq('id', session.id);

      const updated = await loadPublicGuestPayload(venue, table);
      return publicJson(updated);
    }

    return publicJson({ error: 'Unknown guest action.' }, 400);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Request failed.';
    return publicJson({ error: message }, 400);
  }
}
