import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { isSubscriber } from '@/utils/supabase/subscription';
import { readAll } from '@/utils/kitchen/read-all';
import { validPeriod } from '@/utils/panel/types';
import { localeFromPath, type Locale } from '@/i18n/routing';
import {
  buildLiveMonthlyAnalytics,
  periodBounds,
  type AnalyticsEventRow,
  type AnalyticsOrderItemRow,
  type AnalyticsOrderRow,
  type AnalyticsSessionRow,
} from '@/utils/live/analytics';
import type { LiveAnalyticsPayload } from '@/utils/live/types';

export const runtime = 'nodejs';

function json(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { 'Cache-Control': 'private, no-store' },
  });
}

function resolveRequestLocale(request: NextRequest): Locale {
  const queryLocale = request.nextUrl.searchParams.get('locale');
  if (queryLocale === 'pl' || queryLocale === 'ru' || queryLocale === 'en') return queryLocale;
  const headerLocale = request.headers.get('x-restaurantdom-locale');
  if (headerLocale === 'pl' || headerLocale === 'ru' || headerLocale === 'en') return headerLocale;
  const referer = request.headers.get('referer');
  if (referer) {
    try {
      return localeFromPath(new URL(referer).pathname);
    } catch {
      // Ignore malformed referer header
    }
  }
  const cookieLocale = request.cookies.get('restaurantdom-locale')?.value;
  if (cookieLocale === 'pl' || cookieLocale === 'ru' || cookieLocale === 'en') return cookieLocale;
  return 'en';
}

export async function GET(
  request: NextRequest,
  route: { params: Promise<{ period: string }> },
) {
  try {
    const { period } = await route.params;
    if (!validPeriod(period)) {
      return json({ error: 'Allowed periods are 2025-01 through 2027-12.' }, 400);
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return json({ error: 'Sign in again.' }, 401);
    }
    if (!(await isSubscriber(supabase, user.id))) {
      return json({ error: 'An active subscription is required.' }, 403);
    }

    const userId = user.id;
    const locale = resolveRequestLocale(request);
    const forceRefresh = request.nextUrl.searchParams.get('refresh') === '1';
    const { startIso, endIso, isPastMonth } = periodBounds(period);

    const [venueRes, billsRes] = await Promise.all([
      supabase.from('live_venues').select('id, name, currency').eq('user_id', userId).maybeSingle(),
      supabase.from('panel_months').select('bills').eq('user_id', userId).eq('period', period).maybeSingle(),
    ]);

    const bills = billsRes.data?.bills ?? null;

    if (!venueRes.data) {
      const empty = buildLiveMonthlyAnalytics({
        period,
        currency: 'EUR',
        venueName: 'Live',
        locale,
        sessions: [],
        orders: [],
        items: [],
        events: [],
      });
      return json({ ...empty, bills });
    }

    const venueId = String(venueRes.data.id);
    const venueName = String(venueRes.data.name || 'Live');
    const currency = String(venueRes.data.currency || 'EUR');

    // Use cached snapshot for closed past months when available (re-computed if locale differs or refresh requested)
    if (isPastMonth && !forceRefresh) {
      const { data: snap } = await supabase
        .from('live_analytics_snapshots')
        .select('report, insights, computed_at')
        .eq('user_id', userId)
        .eq('period', period)
        .maybeSingle();

      if (snap && snap.insights) {
        const snapMeta = snap.insights as Record<string, unknown>;
        if (snapMeta._locale === locale) {
          const { _locale: _ignored, ...cleanInsights } = snapMeta;
          void _ignored;
          const payload: LiveAnalyticsPayload = {
            period,
            currency,
            venueName,
            cached: true,
            computedAt: String(snap.computed_at),
            hasData: Boolean(snap.report),
            report: (snap.report as LiveAnalyticsPayload['report']) || null,
            insights: cleanInsights as unknown as LiveAnalyticsPayload['insights'],
          };
          return json({ ...payload, bills });
        }
      }
    }

    // Query indexed monthly records in parallel (paginated via readAll to handle busy venues smoothly)
    const [sessionsRaw, ordersRaw, itemsRaw, eventsRaw] = await Promise.all([
      readAll((from, to) =>
        supabase
          .from('live_sessions')
          .select(
            'id, table_id, table_number, floor_name, guest_count, status, payment_method, waiter_call_count, waiter_ack_count, total_waiter_response_sec, opened_at, closed_at',
          )
          .eq('user_id', userId)
          .eq('venue_id', venueId)
          .gte('opened_at', startIso)
          .lt('opened_at', endIso)
          .order('opened_at', { ascending: true })
          .range(from, to),
      ),
      readAll((from, to) =>
        supabase
          .from('live_orders')
          .select(
            'id, table_id, session_id, round_number, order_source, handled_by_name, status, subtotal, created_at, accepted_at, preparing_started_at, ready_at, served_at',
          )
          .eq('user_id', userId)
          .eq('venue_id', venueId)
          .gte('created_at', startIso)
          .lt('created_at', endIso)
          .order('created_at', { ascending: true })
          .range(from, to),
      ),
      readAll((from, to) =>
        supabase
          .from('live_order_items')
          .select(
            'id, order_id, session_id, dish_name, category, quantity, unit_price, line_total, vat_rate, net_total, vat_amount, prep_target_minutes, created_at',
          )
          .eq('user_id', userId)
          .eq('venue_id', venueId)
          .gte('created_at', startIso)
          .lt('created_at', endIso)
          .order('created_at', { ascending: true })
          .range(from, to),
      ),
      readAll((from, to) =>
        supabase
          .from('live_events')
          .select('event_type, session_id, created_at')
          .eq('user_id', userId)
          .eq('venue_id', venueId)
          .gte('created_at', startIso)
          .lt('created_at', endIso)
          .order('created_at', { ascending: true })
          .range(from, to),
      ),
    ]);

    const sessions: AnalyticsSessionRow[] = sessionsRaw.map(r => ({
      id: String(r.id),
      table_id: String(r.table_id),
      table_number: String(r.table_number || ''),
      floor_name: String(r.floor_name || 'Main Floor'),
      guest_count: Number(r.guest_count || 2),
      status: (r.status as AnalyticsSessionRow['status']) || 'open',
      payment_method: (r.payment_method as AnalyticsSessionRow['payment_method']) || 'counter',
      waiter_call_count: Number(r.waiter_call_count || 0),
      waiter_ack_count: Number(r.waiter_ack_count || 0),
      total_waiter_response_sec: Number(r.total_waiter_response_sec || 0),
      opened_at: String(r.opened_at),
      closed_at: (r.closed_at as string | null) || null,
    }));

    const orders: AnalyticsOrderRow[] = ordersRaw.map(r => ({
      id: String(r.id),
      table_id: String(r.table_id),
      session_id: String(r.session_id),
      round_number: Number(r.round_number || 1),
      order_source: (r.order_source as AnalyticsOrderRow['order_source']) || 'guest_qr_nfc',
      handled_by_name: String(r.handled_by_name || ''),
      status: (r.status as AnalyticsOrderRow['status']) || 'pending',
      subtotal: Number(r.subtotal || 0),
      created_at: String(r.created_at),
      accepted_at: (r.accepted_at as string | null) || null,
      preparing_started_at: (r.preparing_started_at as string | null) || null,
      ready_at: (r.ready_at as string | null) || null,
      served_at: (r.served_at as string | null) || null,
    }));

    // Handle orders placed just after midnight on the 1st of the month belonging to a session opened just before midnight
    const knownSessionIds = new Set(sessions.map(s => s.id));
    const missingSessionIds = [...new Set(orders.map(o => o.session_id).filter(id => !knownSessionIds.has(id)))];
    if (missingSessionIds.length > 0) {
      const { data: extraSessions } = await supabase
        .from('live_sessions')
        .select(
          'id, table_id, table_number, floor_name, guest_count, status, payment_method, waiter_call_count, waiter_ack_count, total_waiter_response_sec, opened_at, closed_at',
        )
        .eq('user_id', userId)
        .eq('venue_id', venueId)
        .in('id', missingSessionIds);

      for (const r of extraSessions || []) {
        sessions.push({
          id: String(r.id),
          table_id: String(r.table_id),
          table_number: String(r.table_number || ''),
          floor_name: String(r.floor_name || 'Main Floor'),
          guest_count: Number(r.guest_count || 2),
          status: (r.status as AnalyticsSessionRow['status']) || 'open',
          payment_method: (r.payment_method as AnalyticsSessionRow['payment_method']) || 'counter',
          waiter_call_count: Number(r.waiter_call_count || 0),
          waiter_ack_count: Number(r.waiter_ack_count || 0),
          total_waiter_response_sec: Number(r.total_waiter_response_sec || 0),
          opened_at: String(r.opened_at),
          closed_at: (r.closed_at as string | null) || null,
        });
      }
    }

    const items: AnalyticsOrderItemRow[] = itemsRaw.map(r => ({
      id: String(r.id),
      order_id: String(r.order_id),
      session_id: (r.session_id as string | null) || null,
      dish_name: String(r.dish_name),
      category: String(r.category || 'Other'),
      quantity: Number(r.quantity || 1),
      unit_price: Number(r.unit_price || 0),
      line_total: Number(r.line_total || 0),
      vat_rate: r.vat_rate === null || r.vat_rate === undefined ? null : Number(r.vat_rate),
      net_total: r.net_total === null || r.net_total === undefined ? null : Number(r.net_total),
      vat_amount: r.vat_amount === null || r.vat_amount === undefined ? null : Number(r.vat_amount),
      prep_target_minutes:
        r.prep_target_minutes === null || r.prep_target_minutes === undefined
          ? null
          : Number(r.prep_target_minutes),
      created_at: String(r.created_at),
    }));

    const events: AnalyticsEventRow[] = eventsRaw.map(r => ({
      event_type: String(r.event_type),
      session_id: (r.session_id as string | null) || null,
      created_at: String(r.created_at),
    }));

    const payload = buildLiveMonthlyAnalytics({
      period,
      currency,
      venueName,
      locale,
      sessions,
      orders,
      items,
      events,
    });

    // Persist cache for closed past months so subsequent opens are instant
    if (isPastMonth && payload.hasData) {
      await supabase.from('live_analytics_snapshots').upsert(
        {
          user_id: userId,
          venue_id: venueId,
          period,
          report: payload.report,
          insights: { ...payload.insights, _locale: locale },
          source_order_count: orders.length,
          computed_at: payload.computedAt,
        },
        { onConflict: 'user_id,period' },
      );
    }

    return json({ ...payload, bills });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not load Live analytics.';
    return json({ error: message }, 500);
  }
}
