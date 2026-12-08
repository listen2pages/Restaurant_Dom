import { NextRequest } from 'next/server';
import { context, failure, HttpError, json } from '@/utils/workspace/server';
import {
  ensureLiveVenue,
  invalidateLiveAnalyticsPeriod,
  loadStaffLiveState,
  recordLiveEvent,
  resolveSiteOrigin,
} from '@/utils/live/server';
import {
  ALLOWED_PAYMENT_METHODS,
  cleanText,
  computeLineTaxBreakdown,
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

      const { data: tableRow } = await supabase
        .from('live_tables')
        .select('id, table_number, floor_name')
        .eq('id', tableId)
        .eq('venue_id', venue.id)
        .eq('user_id', userId)
        .maybeSingle();

      if (!tableRow) throw new HttpError('Table not found.', 404);

      const { data: existing } = await supabase
        .from('live_sessions')
        .select('id')
        .eq('table_id', tableId)
        .eq('venue_id', venue.id)
        .eq('user_id', userId)
        .in('status', ['open', 'bill_requested', 'paid'])
        .maybeSingle();

      if (!existing) {
        const { error } = await supabase.from('live_sessions').insert({
          user_id: userId,
          venue_id: venue.id,
          table_id: tableId,
          table_number: String(tableRow.table_number),
          floor_name: String(tableRow.floor_name || 'Main Floor'),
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
        .eq('venue_id', venue.id)
        .eq('user_id', userId);

      return json(await loadStaffLiveState(supabase, userId, resolveSiteOrigin(request.url)));
    }

    if (body.action === 'ack_waiter') {
      const sessionId = cleanText(body.session_id, 64);
      if (!/^[0-9a-f-]{36}$/i.test(sessionId)) throw new HttpError('Invalid session id.');
      const note = cleanText(body.note, 200) || 'Soon – on my way';

      const { data: current } = await supabase
        .from('live_sessions')
        .select('id, table_id, waiter_called_at, waiter_ack_at, waiter_ack_count, total_waiter_response_sec, opened_at')
        .eq('id', sessionId)
        .eq('venue_id', venue.id)
        .eq('user_id', userId)
        .maybeSingle();

      if (!current) throw new HttpError('Session not found.', 404);

      const nowIso = new Date().toISOString();
      const patch: Record<string, unknown> = {
        waiter_ack_at: nowIso,
        waiter_ack_note: note,
      };

      let responseSec: number | null = null;
      if (current.waiter_called_at && !current.waiter_ack_at) {
        const diffSec = Math.max(
          1,
          Math.min(7200, Math.round((Date.now() - Date.parse(String(current.waiter_called_at))) / 1000)),
        );
        responseSec = diffSec;
        patch.waiter_ack_count = Number(current.waiter_ack_count || 0) + 1;
        patch.total_waiter_response_sec = Number(current.total_waiter_response_sec || 0) + diffSec;
      }

      const { error } = await supabase
        .from('live_sessions')
        .update(patch)
        .eq('id', sessionId)
        .eq('venue_id', venue.id)
        .eq('user_id', userId);

      if (error) throw new HttpError('Could not acknowledge waiter call.', 400);

      await recordLiveEvent(supabase, {
        userId,
        venueId: venue.id,
        tableId: String(current.table_id),
        sessionId,
        eventType: 'waiter_acked',
        meta: responseSec !== null ? { response_sec: responseSec } : {},
      });
      await invalidateLiveAnalyticsPeriod(supabase, userId, current.opened_at as string | null);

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
        .eq('venue_id', venue.id)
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

      const { data: current } = await supabase
        .from('live_sessions')
        .select('id, table_id, opened_at')
        .eq('id', sessionId)
        .eq('venue_id', venue.id)
        .eq('user_id', userId)
        .maybeSingle();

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
        .eq('venue_id', venue.id)
        .eq('user_id', userId);

      if (error) throw new HttpError('Could not mark session as paid.', 400);

      if (current) {
        await recordLiveEvent(supabase, {
          userId,
          venueId: venue.id,
          tableId: String(current.table_id),
          sessionId,
          eventType: 'session_paid',
          meta: { payment_method: paymentMethod },
        });
        await invalidateLiveAnalyticsPeriod(supabase, userId, current.opened_at as string | null);
      }
      return json(await loadStaffLiveState(supabase, userId, resolveSiteOrigin(request.url)));
    }

    if (body.action === 'close_table') {
      const tableId = cleanText(body.table_id, 64);
      const sessionId = cleanText(body.session_id, 64);
      const now = new Date().toISOString();

      let closedSession: { id: string; table_id: string; opened_at: string } | null = null;

      if (sessionId && /^[0-9a-f-]{36}$/i.test(sessionId)) {
        const { data } = await supabase
          .from('live_sessions')
          .update({
            status: 'closed',
            closed_at: now,
            waiter_called_at: null,
          })
          .eq('id', sessionId)
          .eq('venue_id', venue.id)
          .eq('user_id', userId)
          .select('id, table_id, opened_at')
          .maybeSingle();
        closedSession = data as { id: string; table_id: string; opened_at: string } | null;
      } else if (tableId && /^[0-9a-f-]{36}$/i.test(tableId)) {
        const { data } = await supabase
          .from('live_sessions')
          .update({
            status: 'closed',
            closed_at: now,
            waiter_called_at: null,
          })
          .eq('table_id', tableId)
          .eq('venue_id', venue.id)
          .eq('user_id', userId)
          .in('status', ['open', 'bill_requested', 'paid'])
          .select('id, table_id, opened_at')
          .maybeSingle();
        closedSession = data as { id: string; table_id: string; opened_at: string } | null;
      }

      if (tableId && /^[0-9a-f-]{36}$/i.test(tableId)) {
        await supabase
          .from('live_tables')
          .update({ status: 'available', reserved_name: '', reserved_time: '' })
          .eq('id', tableId)
          .eq('venue_id', venue.id)
          .eq('user_id', userId);
      }

      if (closedSession) {
        const dwellSec = Math.max(
          0,
          Math.round((Date.now() - Date.parse(closedSession.opened_at)) / 1000),
        );
        await recordLiveEvent(supabase, {
          userId,
          venueId: venue.id,
          tableId: closedSession.table_id,
          sessionId: closedSession.id,
          eventType: 'session_closed',
          meta: { dwell_sec: dwellSec },
        });
        await invalidateLiveAnalyticsPeriod(supabase, userId, closedSession.opened_at);
      }

      return json(await loadStaffLiveState(supabase, userId, resolveSiteOrigin(request.url)));
    }

    if (body.action === 'add_staff_order') {
      const tableId = cleanText(body.table_id, 64);
      if (!/^[0-9a-f-]{36}$/i.test(tableId)) throw new HttpError('Invalid table id.');
      const input = validateGuestOrderInput(body);

      const { data: tableRow } = await supabase
        .from('live_tables')
        .select('id, table_number, floor_name')
        .eq('id', tableId)
        .eq('venue_id', venue.id)
        .eq('user_id', userId)
        .maybeSingle();

      if (!tableRow) throw new HttpError('Table not found.', 404);

      const { data: dishes } = await supabase
        .from('kitchen_items')
        .select('id, name, category, sale_price, vat, prep_minutes')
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
        const lineTotal = roundMoney(unitPrice * i.quantity);
        const tax = computeLineTaxBreakdown(lineTotal, d.vat as number | null);
        return {
          dish_id: String(d.id),
          dish_name: String(d.name),
          category: String(d.category || 'Other'),
          unit_price: unitPrice,
          quantity: i.quantity,
          line_total: lineTotal,
          vat_rate: tax.vat_rate,
          net_total: tax.net_total,
          vat_amount: tax.vat_amount,
          prep_target_minutes:
            d.prep_minutes === null || d.prep_minutes === undefined ? null : Number(d.prep_minutes),
          notes: i.notes,
        };
      });

      let { data: session } = await supabase
        .from('live_sessions')
        .select('id')
        .eq('table_id', tableId)
        .eq('venue_id', venue.id)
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
            table_number: String(tableRow.table_number),
            floor_name: String(tableRow.floor_name || 'Main Floor'),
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
      const now = new Date().toISOString();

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
          order_source: 'staff_manual',
          status: 'accepted',
          accepted_at: now,
          subtotal,
        })
        .select('id')
        .single();

      if (orderErr || !order) throw new HttpError('Could not create order.', 400);

      await supabase.from('live_order_items').insert(
        resolvedItems.map(item => ({
          user_id: userId,
          venue_id: venue.id,
          session_id: session!.id,
          table_id: tableId,
          order_id: order.id,
          ...item,
        })),
      );

      await supabase
        .from('live_tables')
        .update({ status: 'occupied', reserved_name: '', reserved_time: '' })
        .eq('id', tableId)
        .eq('venue_id', venue.id)
        .eq('user_id', userId);

      await recordLiveEvent(supabase, {
        userId,
        venueId: venue.id,
        tableId,
        sessionId: session.id,
        eventType: 'order_placed',
        meta: { source: 'staff_manual', round: nextRound, subtotal },
      });
      await invalidateLiveAnalyticsPeriod(supabase, userId, now);

      return json(await loadStaffLiveState(supabase, userId, resolveSiteOrigin(request.url)), 201);
    }

    throw new HttpError('Unsupported session action.');
  } catch (error) {
    return failure(error);
  }
}
