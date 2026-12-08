import { NextRequest, NextResponse } from 'next/server';
import {
  invalidateLiveAnalyticsPeriod,
  loadPublicGuestPayload,
  recordLiveEvent,
  resolvePublicTableContext,
} from '@/utils/live/server';
import { computeLineTaxBreakdown, roundMoney, validateGuestOrderInput } from '@/utils/live/validate';

const guestBurst = new Map<string, number[]>();
const ALLOWED_GUEST_TELEMETRY = new Set(['hub_open', 'menu_view', 'wifi_copy', 'review_click']);

function allowGuestRequest(key: string, maxPerMinute = 45): boolean {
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
    const venueId = String(venueRow.id);
    const tableId = String(tableRow.id);
    const body = await request.json();
    const action = body?.action;

    // Lightweight customer behavior telemetry (NFC/QR hub open, menu view, Wi-Fi copy, review click)
    if (action === 'track_event') {
      const eventType = typeof body?.event_type === 'string' ? body.event_type : '';
      if (!ALLOWED_GUEST_TELEMETRY.has(eventType)) {
        return publicJson({ ok: false }, 400);
      }
      const { data: activeSess } = await admin
        .from('live_sessions')
        .select('id')
        .eq('table_id', tableId)
        .eq('venue_id', venueId)
        .eq('user_id', ownerId)
        .in('status', ['open', 'bill_requested', 'paid'])
        .maybeSingle();

      await recordLiveEvent(admin, {
        userId: ownerId,
        venueId,
        tableId,
        sessionId: activeSess ? String(activeSess.id) : null,
        eventType: eventType as 'hub_open' | 'menu_view' | 'wifi_copy' | 'review_click',
      });
      return publicJson({ ok: true });
    }

    if (tableRow.status === 'blocked') {
      return publicJson({ error: 'This table is currently unavailable. Please speak to staff.' }, 409);
    }

    const getOrCreateActiveSession = async (guestCount = 2) => {
      const { data: existing } = await admin
        .from('live_sessions')
        .select('*')
        .eq('table_id', tableId)
        .eq('venue_id', venueId)
        .eq('user_id', ownerId)
        .in('status', ['open', 'bill_requested', 'paid'])
        .maybeSingle();

      if (existing) return existing;

      const { data: created, error } = await admin
        .from('live_sessions')
        .insert({
          user_id: ownerId,
          venue_id: venueId,
          table_id: tableId,
          table_number: String(tableRow.table_number),
          floor_name: String(tableRow.floor_name || 'Main Floor'),
          guest_count: guestCount,
          status: 'open',
        })
        .select('*')
        .single();

      if (error && error.code === '23505') {
        const { data: winner } = await admin
          .from('live_sessions')
          .select('*')
          .eq('table_id', tableId)
          .eq('venue_id', venueId)
          .eq('user_id', ownerId)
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
        admin
          .from('kitchen_items')
          .select('id, name, category, sale_price, vat, prep_minutes')
          .eq('user_id', ownerId)
          .in('id', dishIds),
        admin
          .from('live_menu_controls')
          .select('dish_id, is_sold_out, is_visible')
          .eq('user_id', ownerId)
          .in('dish_id', dishIds),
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
        const lineTotal = roundMoney(unitPrice * i.quantity);
        const tax = computeLineTaxBreakdown(lineTotal, dish.vat as number | null);
        return {
          dish_id: String(dish.id),
          dish_name: String(dish.name),
          category: String(dish.category || 'Other'),
          unit_price: unitPrice,
          quantity: i.quantity,
          line_total: lineTotal,
          vat_rate: tax.vat_rate,
          net_total: tax.net_total,
          vat_amount: tax.vat_amount,
          prep_target_minutes:
            dish.prep_minutes === null || dish.prep_minutes === undefined
              ? null
              : Number(dish.prep_minutes),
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
          venue_id: venueId,
          table_id: tableId,
          session_id: session.id,
          round_number: nextRound,
          guest_name: input.guest_name,
          customer_notes: input.customer_notes,
          order_source: 'guest_qr_nfc',
          status: 'pending',
          subtotal,
        })
        .select('id, order_number, round_number, created_at')
        .single();

      if (orderErr || !order) {
        return publicJson({ error: 'Could not send order to the kitchen.' }, 500);
      }

      const { error: itemsErr } = await admin.from('live_order_items').insert(
        resolvedItems.map(item => ({
          user_id: ownerId,
          venue_id: venueId,
          session_id: session.id,
          table_id: tableId,
          order_id: order.id,
          ...item,
        })),
      );
      if (itemsErr) {
        await admin.from('live_orders').delete().eq('id', order.id);
        return publicJson({ error: 'Could not save order items.' }, 500);
      }

      await Promise.all([
        admin
          .from('live_tables')
          .update({ status: 'occupied', reserved_name: '', reserved_time: '' })
          .eq('id', tableId)
          .eq('venue_id', venueId),
        session.status === 'bill_requested'
          ? admin.from('live_sessions').update({ status: 'open' }).eq('id', session.id)
          : Promise.resolve(),
        recordLiveEvent(admin, {
          userId: ownerId,
          venueId,
          tableId,
          sessionId: String(session.id),
          eventType: 'order_placed',
          meta: { source: 'guest_qr_nfc', round: nextRound, subtotal, items: resolvedItems.length },
        }),
        invalidateLiveAnalyticsPeriod(admin, ownerId, order.created_at as string | null),
      ]);

      const updated = await loadPublicGuestPayload(venue, table);
      return publicJson({ ...updated, createdOrder: order }, 201);
    }

    if (action === 'call_waiter') {
      const session = await getOrCreateActiveSession(2);
      const nextCallCount = Number(session.waiter_call_count || 0) + 1;
      await Promise.all([
        admin
          .from('live_sessions')
          .update({
            waiter_called_at: new Date().toISOString(),
            waiter_ack_at: null,
            waiter_ack_note: '',
            waiter_call_count: nextCallCount,
          })
          .eq('id', session.id),
        tableRow.status !== 'occupied'
          ? admin
              .from('live_tables')
              .update({ status: 'occupied', reserved_name: '', reserved_time: '' })
              .eq('id', tableId)
              .eq('venue_id', venueId)
          : Promise.resolve(),
        recordLiveEvent(admin, {
          userId: ownerId,
          venueId,
          tableId,
          sessionId: String(session.id),
          eventType: 'waiter_called',
        }),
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
      await Promise.all([
        admin
          .from('live_sessions')
          .update({
            status: 'bill_requested',
            bill_requested_at: new Date().toISOString(),
          })
          .eq('id', session.id),
        recordLiveEvent(admin, {
          userId: ownerId,
          venueId,
          tableId,
          sessionId: String(session.id),
          eventType: 'bill_requested',
        }),
      ]);

      const updated = await loadPublicGuestPayload(venue, table);
      return publicJson(updated);
    }

    return publicJson({ error: 'Unknown guest action.' }, 400);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Request failed.';
    return publicJson({ error: message }, 400);
  }
}
