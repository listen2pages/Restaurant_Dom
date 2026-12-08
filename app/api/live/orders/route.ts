import { NextRequest } from 'next/server';
import { context, failure, HttpError, json } from '@/utils/workspace/server';
import {
  invalidateLiveAnalyticsPeriod,
  loadStaffLiveState,
  resolveSiteOrigin,
} from '@/utils/live/server';
import { ALLOWED_ORDER_STATUSES, cleanText } from '@/utils/live/validate';
import type { OrderStatus } from '@/utils/live/types';

export async function PATCH(request: NextRequest) {
  try {
    const { supabase, userId } = await context();
    const body = await request.json();
    const orderId = cleanText(body.order_id, 64);
    const status = cleanText(body.status, 30) as OrderStatus;
    const declineReason = cleanText(body.decline_reason, 300);

    if (!/^[0-9a-f-]{36}$/i.test(orderId)) throw new HttpError('Invalid order id.');
    if (!ALLOWED_ORDER_STATUSES.includes(status)) throw new HttpError('Invalid order status.');

    const { data: current } = await supabase
      .from('live_orders')
      .select('id, created_at, accepted_at, preparing_started_at, ready_at, served_at')
      .eq('id', orderId)
      .eq('user_id', userId)
      .maybeSingle();

    if (!current) throw new HttpError('Order not found.', 404);

    const now = new Date().toISOString();
    const patch: Record<string, unknown> = { status };

    if (status === 'accepted') {
      if (!current.accepted_at) patch.accepted_at = now;
    } else if (status === 'preparing') {
      if (!current.accepted_at) patch.accepted_at = now;
      if (!current.preparing_started_at) patch.preparing_started_at = now;
    } else if (status === 'ready') {
      if (!current.accepted_at) patch.accepted_at = now;
      if (!current.preparing_started_at) patch.preparing_started_at = now;
      if (!current.ready_at) patch.ready_at = now;
    } else if (status === 'served') {
      if (!current.accepted_at) patch.accepted_at = now;
      if (!current.preparing_started_at) patch.preparing_started_at = now;
      if (!current.ready_at) patch.ready_at = now;
      if (!current.served_at) patch.served_at = now;
    } else if (status === 'declined') {
      patch.decline_reason = declineReason || 'Item unavailable';
      patch.declined_at = now;
    }

    const { error } = await supabase
      .from('live_orders')
      .update(patch)
      .eq('id', orderId)
      .eq('user_id', userId);

    if (error) throw new HttpError('Could not update order status.', 400);
    await invalidateLiveAnalyticsPeriod(supabase, userId, current.created_at as string | null);
    return json(await loadStaffLiveState(supabase, userId, resolveSiteOrigin(request.url)));
  } catch (error) {
    return failure(error);
  }
}
