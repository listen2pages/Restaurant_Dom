import { NextRequest } from 'next/server';
import { context, failure, HttpError, json } from '@/utils/workspace/server';
import { loadStaffLiveState, resolveSiteOrigin } from '@/utils/live/server';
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

    const patch: Record<string, unknown> = { status };
    if (status === 'declined') {
      patch.decline_reason = declineReason || 'Item unavailable';
    }

    const { error } = await supabase
      .from('live_orders')
      .update(patch)
      .eq('id', orderId)
      .eq('user_id', userId);

    if (error) throw new HttpError('Could not update order status.', 400);
    return json(await loadStaffLiveState(supabase, userId, resolveSiteOrigin(request.url)));
  } catch (error) {
    return failure(error);
  }
}
