import { NextRequest } from 'next/server';
import { context, failure, HttpError, json } from '@/utils/workspace/server';
import { ensureLiveVenue, loadStaffLiveState, resolveSiteOrigin } from '@/utils/live/server';
import {
  ALLOWED_PAYMENT_METHODS,
  cleanText,
  roundMoney,
  validateGuestOrderInput,
} from '@/utils/live/validate';
import type { PaymentMethod } from '@/utils/live/types';

export async function POST(request: NextRequest) {
  try {
    const { supabase, userId } = await context();
    const venue = await ensureLiveVenue(supabase, userId);
    const body = await request.json();

    if (body.action === 'open_session') {
      const tableId = cleanText(body.table_id, 64);
      if (!/^[0-9a-f-]{36}$/i.test(tableId)) throw new HttpError('Invalid table id.');
      const guestCount = Math.min(30, Math.max(1, Math.round(Number(body.guest_count || 2))));

      const { data: existing } = await supabase
        .from('live_sessions')
        .select('id')
        .eq('table_id', tableId)
        .eq('user_id', userId)
        .in('status', ['open', 'bill_requested', 'paid'])
        .maybeSingle();

      if (!existing) {
        const { error } = await supabase.from('live_sessions').insert({
          user_id: userId,
          venue_id: venue.id,
          table_id: tableId,
          guest_count: guestCount,
          status: 'open',
        });
        if (error && error.code !== '23505') {
          throw new HttpError('Could not open table session.', 400);
        }
      }

      await supabase
        .from('live_tables')
        .update({ status: 'occupied', reserved_name: '', reserved_time: '' })
        .eq('id', tableId)
        .eq('user_id', userId);

      return json(await loadStaffLiveState(supabase, userId, resolveSiteOrigin(request.url)));
    }

    if (body.action === 'ack_waiter') {
      const sessionId = cleanText(body.session_id, 64);
      if (!/^[0-9a-f-]{36}$/i.test(sessionId)) throw new HttpError('Invalid session id.');
      const note = cleanText(body.note, 200) || 'Soon – on my way';

      const { error } = await supabase
        .from('live_sessions')
        .update({
          waiter_ack_at: new Date().toISOString(),
          waiter_ack_note: note,
        })
        .eq('id', sessionId)
        .eq('user_id', userId);

      if (error) throw new HttpError('Could not acknowledge waiter call.', 400);
      return json(await loadStaffLiveState(supabase, userId, resolveSiteOrigin(request.url)));
    }

    if (body.action === 'dismiss_waiter') {
      const sessionId = cleanText(body.session_id, 64);
      if (!/^[0-9a-f-]{36}$/i.test(sessionId)) throw new HttpError('Invalid session id.');

      const { error } = await supabase
        .from('live_sessions')
        .update({
          waiter_called_at: null,
          waiter_ack_at: null,
          waiter_ack_note: '',
        })
        .eq('id', sessionId)
        .eq('user_id', userId);

      if (error) throw new HttpError('Could not dismiss alert.', 400);
      return json(await loadStaffLiveState(supabase, userId, resolveSiteOrigin(request.url)));
    }

    if (body.action === 'mark_paid') {
      const sessionId = cleanText(body.session_id, 64);
      if (!/^[0-9a-f-]{36}$/i.test(sessionId)) throw new HttpError('Invalid session id.');
      const paymentMethod: PaymentMethod = ALLOWED_PAYMENT_METHODS.includes(body.payment_method)
        ? body.payment_method
        : 'counter';

      const { error } = await supabase
        .from('live_sessions')
        .update({
          status: 'paid',
          paid_at: new Date().toISOString(),
          payment_method: paymentMethod,
          waiter_called_at: null,
          waiter_ack_at: null,
        })
        .eq('id', sessionId)
        .eq('user_id', userId);

      if (error) throw new HttpError('Could not mark session as paid.', 400);
      return json(await loadStaffLiveState(supabase, userId, resolveSiteOrigin(request.url)));
    }

    if (body.action === 'close_table') {
      const tableId = cleanText(body.table_id, 64);
      const sessionId = cleanText(body.session_id, 64);
      const now = new Date().toISOString();

      if (sessionId && /^[0-9a-f-]{36}$/i.test(sessionId)) {
        await supabase
          .from('live_sessions')
          .update({
            status: 'closed',
            closed_at: now,
            waiter_called_at: null,
          })
          .eq('id', sessionId)
          .eq('user_id', userId);
      } else if (tableId && /^[0-9a-f-]{36}$/i.test(tableId)) {
        await supabase
          .from('live_sessions')
          .update({
            status: 'closed',
            closed_at: now,
            waiter_called_at: null,
          })
          .eq('table_id', tableId)
          .eq('user_id', userId)
          .in('status', ['open', 'bill_requested', 'paid']);
      }

      if (tableId && /^[0-9a-f-]{36}$/i.test(tableId)) {
        await supabase
          .from('live_tables')
          .update({ status: 'available', reserved_name: '', reserved_time: '' })
          .eq('id', tableId)
          .eq('user_id', userId);
      }

      return json(await loadStaffLiveState(supabase, userId, resolveSiteOrigin(request.url)));
    }

    if (body.action === 'add_staff_order') {
      const tableId = cleanText(body.table_id, 64);
      if (!/^[0-9a-f-]{36}$/i.test(tableId)) throw new HttpError('Invalid table id.');
      const input = validateGuestOrderInput(body);

      const { data: dishes } = await supabase
        .from('kitchen_items')
        .select('id, name, sale_price')
        .eq('user_id', userId)
        .in(
          'id',
          input.items.map(i => i.dish_id),
        );

      const dishMap = new Map((dishes || []).map(d => [String(d.id), d]));
      const resolvedItems = input.items.map(i => {
        const d = dishMap.get(i.dish_id);
        if (!d) throw new HttpError('Selected menu item no longer exists.');
        const unitPrice = roundMoney(Number(d.sale_price ?? 0));
        return {
          dish_id: String(d.id),
          dish_name: String(d.name),
          unit_price: unitPrice,
          quantity: i.quantity,
          line_total: roundMoney(unitPrice * i.quantity),
          notes: i.notes,
        };
      });

      let { data: session } = await supabase
        .from('live_sessions')
        .select('id')
        .eq('table_id', tableId)
        .eq('user_id', userId)
        .in('status', ['open', 'bill_requested', 'paid'])
        .maybeSingle();

      if (!session) {
        const { data: created } = await supabase
          .from('live_sessions')
          .insert({
            user_id: userId,
            venue_id: venue.id,
            table_id: tableId,
            guest_count: input.guest_count,
            status: 'open',
          })
          .select('id')
          .single();
        session = created;
      }
      if (!session) throw new HttpError('Could not open table session.');

      const { data: prevOrders } = await supabase
        .from('live_orders')
        .select('round_number')
        .eq('session_id', session.id)
        .order('round_number', { ascending: false })
        .limit(1);

      const nextRound = ((prevOrders?.[0]?.round_number as number | undefined) || 0) + 1;
      const subtotal = roundMoney(resolvedItems.reduce((acc, item) => acc + item.line_total, 0));

      const { data: order, error: orderErr } = await supabase
        .from('live_orders')
        .insert({
          user_id: userId,
          venue_id: venue.id,
          table_id: tableId,
          session_id: session.id,
          round_number: nextRound,
          guest_name: input.guest_name || 'Staff',
          customer_notes: input.customer_notes,
          status: 'accepted',
          subtotal,
        })
        .select('id')
        .single();

      if (orderErr || !order) throw new HttpError('Could not create order.', 400);

      await supabase.from('live_order_items').insert(
        resolvedItems.map(item => ({
          user_id: userId,
          order_id: order.id,
          ...item,
        })),
      );

      await supabase
        .from('live_tables')
        .update({ status: 'occupied', reserved_name: '', reserved_time: '' })
        .eq('id', tableId)
        .eq('user_id', userId);

      return json(await loadStaffLiveState(supabase, userId, resolveSiteOrigin(request.url)), 201);
    }

    throw new HttpError('Unsupported session action.');
  } catch (error) {
    return failure(error);
  }
}
