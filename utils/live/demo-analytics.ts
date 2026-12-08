import type { Locale } from '@/i18n/routing';
import type { LiveAnalyticsPayload } from './types';
import {
  buildLiveMonthlyAnalytics,
  type AnalyticsEventRow,
  type AnalyticsOrderItemRow,
  type AnalyticsOrderRow,
  type AnalyticsSessionRow,
} from './analytics';
import { createDemoLiveState } from './demo-seed';
import { computeLineTaxBreakdown, roundMoney } from './validate';

/** Deterministic PRNG so Demo Live Analytics stays consistent across renders and locales. */
function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateDemoLiveAnalytics(period: string, locale: Locale = 'en'): LiveAnalyticsPayload {
  const seed = createDemoLiveState('https://restaurantdom.com', locale);
  const [yearStr, monthStr] = period.split('-');
  const year = Number(yearStr) || 2026;
  const month = Number(monthStr) || 10;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const rand = mulberry32(year * 100 + month * 7 + 42);

  const sessions: AnalyticsSessionRow[] = [];
  const orders: AnalyticsOrderRow[] = [];
  const items: AnalyticsOrderItemRow[] = [];
  const events: AnalyticsEventRow[] = [];

  const staffNames =
    locale === 'pl'
      ? ['Aleksandra M.', 'Piotr L.', 'Katarzyna N.']
      : locale === 'ru'
        ? ['Александра М.', 'Пётр С.', 'Екатерина Н.']
        : ['Alex M.', 'Jordan B.', 'Casey N.'];

  const peakHours = [12, 13, 14, 15, 17, 18, 19, 20, 21, 22];
  let seq = 1;

  for (let day = 1; day <= daysInMonth; day++) {
    const dow = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
    const isWeekend = dow === 0 || dow === 5 || dow === 6;
    const sessionCount = isWeekend ? 13 + Math.floor(rand() * 5) : 8 + Math.floor(rand() * 4);

    for (let sIdx = 0; sIdx < sessionCount; sIdx++) {
      const table = seed.tables[Math.floor(rand() * seed.tables.length)];
      const hour = peakHours[Math.floor(rand() * peakHours.length)];
      const minute = Math.floor(rand() * 55);
      const opened = new Date(Date.UTC(year, month - 1, day, hour, minute, 0));
      const dwellMinutes = 36 + Math.floor(rand() * 48);
      const closed = new Date(opened.getTime() + dwellMinutes * 60_000);

      const sessId = `demo-an-s-${seq++}`;
      const payRoll = rand();
      const paymentMethod = payRoll < 0.64 ? 'card' : payRoll < 0.9 ? 'cash' : 'counter';
      const calledWaiter = rand() < 0.34;
      const waiterCalls = calledWaiter ? (rand() < 0.25 ? 2 : 1) : 0;
      const waiterRespSec = waiterCalls > 0 ? waiterCalls * (26 + Math.floor(rand() * 42)) : 0;

      sessions.push({
        id: sessId,
        table_id: table.id,
        table_number: table.table_number,
        floor_name: table.floor_name,
        guest_count: Math.min(table.seats, 1 + Math.floor(rand() * table.seats)),
        status: 'closed',
        payment_method: paymentMethod,
        waiter_call_count: waiterCalls,
        waiter_ack_count: waiterCalls,
        total_waiter_response_sec: waiterRespSec,
        opened_at: opened.toISOString(),
        closed_at: closed.toISOString(),
      });

      // Guest funnel events
      events.push({ event_type: 'hub_open', session_id: sessId, created_at: opened.toISOString() });
      events.push({ event_type: 'menu_view', session_id: sessId, created_at: opened.toISOString() });
      if (rand() < 0.42) {
        events.push({ event_type: 'wifi_copy', session_id: sessId, created_at: opened.toISOString() });
      }
      if (rand() < 0.14) {
        events.push({ event_type: 'review_click', session_id: sessId, created_at: closed.toISOString() });
      }

      // 1 to 3 rounds per table session (~46% reorder a 2nd round!)
      const rounds = rand() < 0.46 ? (rand() < 0.3 ? 3 : 2) : 1;
      for (let round = 1; round <= rounds; round++) {
        const orderId = `demo-an-o-${seq++}`;
        const orderCreated = new Date(opened.getTime() + (round === 1 ? 3 : 18 + round * 10) * 60_000);
        const isDeclined = rand() < 0.025;
        const confirmMs = (35 + Math.floor(rand() * 75)) * 1000; // 0.6 - 1.8 min
        const queueMs = (60 + Math.floor(rand() * 140)) * 1000; // 1.0 - 3.3 min
        const dishCount = round === 1 ? 2 + Math.floor(rand() * 3) : 1 + Math.floor(rand() * 2);

        const pickedDishes = [];
        for (let k = 0; k < dishCount; k++) {
          // Round 1 prefers mains/starters, Round 2+ prefers drinks/desserts
          const pool =
            round === 1
              ? seed.menu.slice(0, 8)
              : seed.menu.slice(5);
          pickedDishes.push(pool[Math.floor(rand() * pool.length)]);
        }

        const basePrepTarget = Math.max(...pickedDishes.map(d => d.prep_minutes || 6));
        const actualPrepMin = Math.max(2, basePrepTarget + (rand() * 4.2 - 1.2));
        const runnerMs = (70 + Math.floor(rand() * 110)) * 1000;

        const acceptedAt = new Date(orderCreated.getTime() + confirmMs);
        const prepStartAt = new Date(acceptedAt.getTime() + queueMs);
        const readyAt = new Date(prepStartAt.getTime() + actualPrepMin * 60_000);
        const servedAt = new Date(readyAt.getTime() + runnerMs);

        let subtotal = 0;
        for (const dish of pickedDishes) {
          const qty = rand() < 0.2 ? 2 : 1;
          const lineTotal = roundMoney(dish.sale_price * qty);
          const vatRate = dish.category === seed.menu[6].category ? 23 : 8;
          const tax = computeLineTaxBreakdown(lineTotal, vatRate);
          subtotal = roundMoney(subtotal + lineTotal);

          items.push({
            id: `demo-an-i-${seq++}`,
            order_id: orderId,
            session_id: sessId,
            dish_name: dish.name,
            category: dish.category,
            quantity: qty,
            unit_price: dish.sale_price,
            line_total: lineTotal,
            vat_rate: tax.vat_rate,
            net_total: tax.net_total,
            vat_amount: tax.vat_amount,
            prep_target_minutes: dish.prep_minutes,
            created_at: orderCreated.toISOString(),
          });
        }

        orders.push({
          id: orderId,
          table_id: table.id,
          session_id: sessId,
          round_number: round,
          order_source: rand() < 0.84 ? 'guest_qr_nfc' : 'staff_manual',
          handled_by_name: staffNames[Math.floor(rand() * staffNames.length)],
          status: isDeclined ? 'declined' : 'served',
          subtotal,
          created_at: orderCreated.toISOString(),
          accepted_at: isDeclined ? null : acceptedAt.toISOString(),
          preparing_started_at: isDeclined ? null : prepStartAt.toISOString(),
          ready_at: isDeclined ? null : readyAt.toISOString(),
          served_at: isDeclined ? null : servedAt.toISOString(),
        });
      }
    }

    // Add a few extra scans that browsed without ordering (~82% scan-to-order conversion)
    for (let b = 0; b < 2; b++) {
      const t = new Date(Date.UTC(year, month - 1, day, 14 + b * 4, 15, 0)).toISOString();
      events.push({ event_type: 'hub_open', session_id: null, created_at: t });
      events.push({ event_type: 'menu_view', session_id: null, created_at: t });
    }
  }

  return buildLiveMonthlyAnalytics({
    period,
    currency: seed.venue.currency,
    venueName: seed.venue.name,
    locale,
    sessions,
    orders,
    items,
    events,
    cached: false,
  });
}
