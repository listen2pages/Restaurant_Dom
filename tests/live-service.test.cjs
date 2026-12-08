const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { NextRequest } = require('next/server');
const { load } = require('./helpers/ts-loader.cjs');

const liveValidate = load('utils/live/validate.ts');

test('slugifyVenue and generateTableToken produce safe, high-entropy unique URL segments', () => {
  assert.equal(liveValidate.slugifyVenue("Duke's Pizza & Grill!"), 'duke-s-pizza-grill');
  assert.equal(liveValidate.slugifyVenue('Kraków Bistro'), 'krakow-bistro');
  const token = liveValidate.generateTableToken('5');
  assert.match(token, /^t5-[a-z0-9]{10}$/);
  assert.equal(
    liveValidate.buildTableUrl('https://restaurantdom.com/', 'dukes-pizza', token),
    `https://restaurantdom.com/t/dukes-pizza/${token}`,
  );
  const generated = new Set(Array.from({ length: 100 }, () => liveValidate.generateTableToken('5')));
  assert.equal(generated.size, 100);
});

test('computeLineTaxBreakdown computes exact VAT/net and preserves null VAT without guessing', () => {
  assert.deepEqual(liveValidate.computeLineTaxBreakdown(123, 23), {
    vat_rate: 23,
    net_total: 100,
    vat_amount: 23,
  });
  assert.deepEqual(liveValidate.computeLineTaxBreakdown(108, 8), {
    vat_rate: 8,
    net_total: 100,
    vat_amount: 8,
  });
  assert.deepEqual(liveValidate.computeLineTaxBreakdown(45, null), {
    vat_rate: null,
    net_total: null,
    vat_amount: null,
  });
});

test('validateVenueInput sanitizes URLs and blocks unsafe javascript: schemes', () => {
  const valid = liveValidate.validateVenueInput({
    name: "Duke's Pizza",
    slug: 'dukes-pizza',
    currency: 'eur',
    wifi_ssid: 'Dukes Guest',
    wifi_password: 'woodfired1972',
    review_url: 'g.page/r/dukes/review',
    instagram_url: 'https://instagram.com/dukes',
    floors: ['Main Floor', 'Patio'],
  });
  assert.equal(valid.currency, 'EUR');
  assert.equal(valid.review_url, 'https://g.page/r/dukes/review');
  assert.deepEqual(valid.floors, ['Main Floor', 'Patio']);

  assert.throws(() =>
    liveValidate.validateVenueInput({
      name: 'Test',
      review_url: 'javascript:alert(1)',
    }),
  );
});

test('computeSessionTotal excludes declined orders and rounds cleanly', () => {
  const total = liveValidate.computeSessionTotal([
    { status: 'served', subtotal: 11.1 },
    { status: 'pending', subtotal: 12.2 },
    { status: 'declined', subtotal: 99.99 },
  ]);
  assert.equal(total, 23.3);
});

test('computeOccupancy excludes blocked tables from active capacity percentage', () => {
  const occ = liveValidate.computeOccupancy([
    { status: 'occupied' },
    { status: 'occupied' },
    { status: 'available' },
    { status: 'reserved' },
    { status: 'blocked' },
  ]);
  assert.deepEqual(occ, {
    total: 5,
    available: 1,
    reserved: 1,
    occupied: 2,
    blocked: 1,
    percent: 50,
  });
});

test('validateGuestOrderInput enforces UUIDs, quantity bounds, and non-empty items', () => {
  assert.throws(() => liveValidate.validateGuestOrderInput({ items: [] }));
  assert.throws(() =>
    liveValidate.validateGuestOrderInput({
      items: [{ dish_id: 'not-a-uuid', quantity: 1 }],
    }),
  );
  assert.throws(() =>
    liveValidate.validateGuestOrderInput({
      items: [{ dish_id: '10000000-0000-4000-8000-000000000001', quantity: 0 }],
    }),
  );

  const ok = liveValidate.validateGuestOrderInput({
    guest_name: ' Ana ',
    customer_notes: 'No onions',
    items: [{ dish_id: '10000000-0000-4000-8000-000000000001', quantity: 2 }],
  });
  assert.equal(ok.guest_name, 'Ana');
  assert.equal(ok.items[0].quantity, 2);
});

test('validateKitRequestInput validates shipping details and table counts', () => {
  assert.throws(() =>
    liveValidate.validateKitRequestInput({
      contact_name: 'Alex',
      contact_email: 'invalid-email',
      shipping_address: '123 Main Street',
      city: 'Warsaw',
      postal_code: '00-001',
      country: 'Poland',
      table_count: 10,
    }),
  );

  const ok = liveValidate.validateKitRequestInput({
    contact_name: 'Alex Morgan',
    contact_email: 'alex@dukespizza.com',
    contact_phone: '+48 500 100 200',
    shipping_address: '123 Main Street',
    city: 'Warsaw',
    postal_code: '00-001',
    country: 'Poland',
    table_count: 14,
    notes: 'Include table stands',
  });
  assert.equal(ok.table_count, 14);
  assert.equal(ok.city, 'Warsaw');
});

test('middleware protects /live for subscribers and serves /t/* guest URLs directly without locale rewrite', async () => {
  const { middleware } = load('middleware.ts', {
    '@/i18n/routing': load('i18n/routing.ts'),
    '@supabase/ssr': {
      createServerClient: () => ({ auth: { getUser: async () => ({ data: { user: null } }) } }),
    },
    '@/utils/supabase/subscription': { isSubscriber: async () => false },
  });

  const liveRes = await middleware(new NextRequest('http://localhost/live'));
  assert.equal(liveRes.status, 307);
  assert.ok(liveRes.headers.get('location')?.includes('/login'));

  const tableRes = await middleware(new NextRequest('http://localhost/t/dukes-pizza/t5-x8k2r4'));
  assert.equal(tableRes.status, 200);
  assert.equal(tableRes.headers.get('X-Robots-Tag'), 'noindex, nofollow');
  assert.equal(tableRes.headers.get('X-Content-Type-Options'), 'nosniff');
});

test('Live and Demo Live routes and demo data are fully localized across EN, PL, and RU', () => {
  for (const locale of ['en', 'pl', 'ru']) {
    assert.ok(fs.existsSync(`app/${locale}/live/page.tsx`), `app/${locale}/live/page.tsx`);
    assert.ok(fs.existsSync(`app/${locale}/demo-live/page.tsx`), `app/${locale}/demo-live/page.tsx`);
  }
  assert.ok(fs.readFileSync('app/en/demo-live/layout.tsx', 'utf8').includes('Live Demo — Table Ordering'));
  assert.ok(fs.readFileSync('app/pl/demo-live/layout.tsx', 'utf8').includes('Demo Live — Zamówienia ze stolika'));
  assert.ok(fs.readFileSync('app/ru/demo-live/layout.tsx', 'utf8').includes('Демо Live — Заказы за столиком'));
  assert.ok(fs.readFileSync('app/pl/live/layout.tsx', 'utf8').includes('Live — Obsługa sali'));
  assert.ok(fs.readFileSync('app/ru/live/layout.tsx', 'utf8').includes('Live — Зал и заказы'));

  const { createDemoLiveState } = load('utils/live/demo-seed.ts');
  const plDemo = createDemoLiveState('https://restaurantdom.com', 'pl');
  const ruDemo = createDemoLiveState('https://restaurantdom.com', 'ru');
  assert.equal(plDemo.siteUrl, 'https://restaurantdom.com');
  assert.equal(ruDemo.siteUrl, 'https://restaurantdom.com');
  assert.equal(plDemo.venue.floors[0], 'Sala główna');
  assert.equal(plDemo.venue.currency, 'PLN');
  assert.equal(plDemo.menu[0].category, 'Pizze');
  assert.equal(ruDemo.venue.floors[0], 'Основной зал');
  assert.equal(ruDemo.menu[0].category, 'Пицца');
  assert.ok(fs.existsSync('app/t/[venue]/[table]/page.tsx'));
  assert.ok(!fs.readFileSync('components/live/LiveDashboardClient.tsx', 'utf8').includes('window.location.origin'));
  for (const locale of ['en', 'pl', 'ru']) {
    const homePanel = fs.readFileSync(`app/${locale}/home/panel/PanelClient.tsx`, 'utf8');
    const demoPanel = fs.readFileSync(`app/${locale}/demo/panel/DemoPanelClient.tsx`, 'utf8');
    assert.ok(homePanel.includes('LivePanelTabSwitch'), `home panel ${locale} tab switch`);
    assert.ok(homePanel.includes('LiveOpsInsightsView'), `home panel ${locale} insights`);
    assert.ok(demoPanel.includes('LivePanelTabSwitch'), `demo panel ${locale} tab switch`);
    assert.ok(demoPanel.includes('LiveOpsInsightsView'), `demo panel ${locale} insights`);
  }
});

test('buildLiveMonthlyAnalytics computes POS-equivalent report + kitchen & guest behavior telemetry', () => {
  const { buildLiveMonthlyAnalytics, periodBounds } = load('utils/live/analytics.ts');

  const bounds = periodBounds('2026-09', new Date('2026-10-15T12:00:00Z'));
  assert.equal(bounds.startIso, '2026-09-01T00:00:00.000Z');
  assert.equal(bounds.endIso, '2026-10-01T00:00:00.000Z');
  assert.equal(bounds.isPastMonth, true);

  const payload = buildLiveMonthlyAnalytics({
    period: '2026-10',
    currency: 'EUR',
    venueName: "Duke's Pizza",
    locale: 'en',
    sessions: [
      {
        id: 's1',
        table_id: 't1',
        table_number: '5',
        floor_name: 'Main Floor',
        guest_count: 2,
        status: 'closed',
        payment_method: 'card',
        waiter_call_count: 1,
        waiter_ack_count: 1,
        total_waiter_response_sec: 45,
        opened_at: '2026-10-10T18:00:00.000Z',
        closed_at: '2026-10-10T19:00:00.000Z',
      },
      {
        id: 's2',
        table_id: 't2',
        table_number: '8',
        floor_name: 'Patio',
        guest_count: 3,
        status: 'open',
        payment_method: 'counter',
        waiter_call_count: 1,
        waiter_ack_count: 1,
        total_waiter_response_sec: 75,
        opened_at: '2026-10-11T19:00:00.000Z',
        closed_at: null,
      },
    ],
    orders: [
      // Round 1 on s1: 1m confirm, 2m queue, 10m prep, 2m runner, 15m total wait
      {
        id: 'o1',
        table_id: 't1',
        session_id: 's1',
        round_number: 1,
        order_source: 'guest_qr_nfc',
        handled_by_name: 'Alex M.',
        status: 'served',
        subtotal: 21.6,
        created_at: '2026-10-10T18:05:00.000Z',
        accepted_at: '2026-10-10T18:06:00.000Z',
        preparing_started_at: '2026-10-10T18:08:00.000Z',
        ready_at: '2026-10-10T18:18:00.000Z',
        served_at: '2026-10-10T18:20:00.000Z',
      },
      // Round 2 reorder on s1: 1m confirm, 1m queue, 4m prep, 1m runner, 7m total wait
      {
        id: 'o2',
        table_id: 't1',
        session_id: 's1',
        round_number: 2,
        order_source: 'guest_qr_nfc',
        handled_by_name: 'Alex M.',
        status: 'served',
        subtotal: 12.3,
        created_at: '2026-10-10T18:30:00.000Z',
        accepted_at: '2026-10-10T18:31:00.000Z',
        preparing_started_at: '2026-10-10T18:32:00.000Z',
        ready_at: '2026-10-10T18:36:00.000Z',
        served_at: '2026-10-10T18:37:00.000Z',
      },
      // Declined order on s1: MUST NOT count toward revenue or product totals
      {
        id: 'o3',
        table_id: 't1',
        session_id: 's1',
        round_number: 3,
        order_source: 'guest_qr_nfc',
        handled_by_name: 'Alex M.',
        status: 'declined',
        subtotal: 99.0,
        created_at: '2026-10-10T18:45:00.000Z',
        accepted_at: null,
        preparing_started_at: null,
        ready_at: null,
        served_at: null,
      },
      // Open tab order on s2: MUST be included in monthly revenue and counted as open session
      {
        id: 'o4',
        table_id: 't2',
        session_id: 's2',
        round_number: 1,
        order_source: 'staff_manual',
        handled_by_name: 'Jordan B.',
        status: 'preparing',
        subtotal: 10.8,
        created_at: '2026-10-11T19:05:00.000Z',
        accepted_at: '2026-10-11T19:06:00.000Z',
        preparing_started_at: '2026-10-11T19:09:00.000Z',
        ready_at: null,
        served_at: null,
      },
    ],
    items: [
      {
        id: 'i1',
        order_id: 'o1',
        session_id: 's1',
        dish_name: 'Margherita',
        category: 'Pizzas',
        quantity: 2,
        unit_price: 10.8,
        line_total: 21.6,
        vat_rate: 8,
        net_total: 20,
        vat_amount: 1.6,
        prep_target_minutes: 9,
        created_at: '2026-10-10T18:05:00.000Z',
      },
      {
        id: 'i2',
        order_id: 'o2',
        session_id: 's1',
        dish_name: 'Aperol Spritz',
        category: 'Drinks',
        quantity: 1,
        unit_price: 12.3,
        line_total: 12.3,
        vat_rate: 23,
        net_total: 10,
        vat_amount: 2.3,
        prep_target_minutes: 3,
        created_at: '2026-10-10T18:30:00.000Z',
      },
      {
        id: 'i3',
        order_id: 'o3',
        session_id: 's1',
        dish_name: 'Voided Lobster',
        category: 'Mains',
        quantity: 1,
        unit_price: 99,
        line_total: 99,
        vat_rate: 8,
        net_total: 91.67,
        vat_amount: 7.33,
        prep_target_minutes: 20,
        created_at: '2026-10-10T18:45:00.000Z',
      },
      {
        id: 'i4',
        order_id: 'o4',
        session_id: 's2',
        dish_name: 'Margherita',
        category: 'Pizzas',
        quantity: 1,
        unit_price: 10.8,
        line_total: 10.8,
        vat_rate: 8,
        net_total: 10,
        vat_amount: 0.8,
        prep_target_minutes: 9,
        created_at: '2026-10-11T19:05:00.000Z',
      },
    ],
    events: [
      { event_type: 'hub_open', session_id: 's1', created_at: '2026-10-10T18:00:00.000Z' },
      { event_type: 'hub_open', session_id: 's2', created_at: '2026-10-11T19:00:00.000Z' },
      { event_type: 'hub_open', session_id: null, created_at: '2026-10-11T20:00:00.000Z' },
      { event_type: 'hub_open', session_id: null, created_at: '2026-10-11T21:00:00.000Z' },
      { event_type: 'menu_view', session_id: 's1', created_at: '2026-10-10T18:01:00.000Z' },
      { event_type: 'wifi_copy', session_id: 's1', created_at: '2026-10-10T18:02:00.000Z' },
      { event_type: 'review_click', session_id: 's1', created_at: '2026-10-10T18:55:00.000Z' },
    ],
  });

  assert.equal(payload.hasData, true);
  assert.ok(payload.report);
  // Gross: 21.6 + 12.3 + 10.8 = 44.7 (declined 99 excluded!)
  assert.equal(payload.report.totals.gross, 44.7);
  assert.equal(payload.report.totals.net, 40);
  assert.equal(payload.report.totals.vat, 4.7);
  assert.equal(payload.report.totals.quantity, 4);
  assert.equal(payload.report.totals.receipts, 2);
  assert.equal(payload.report.posData.some(p => p.nazwa === 'Voided Lobster'), false);
  assert.equal(payload.report.categoryGroups['Pizzas'], 'main');
  assert.equal(payload.report.categoryGroups['Drinks'], 'drink');
  assert.equal(payload.report.basketStats.attachmentRate, 50); // 1 of 2 main sessions had drinks

  // Insights verification
  assert.equal(payload.insights.openSessionsCount, 1);
  assert.equal(payload.insights.declinedOrders, 1);
  assert.equal(payload.insights.declineRate, 25);
  assert.equal(payload.insights.avgConfirmMinutes, 1); // (1 + 1 + 1) / 3
  assert.equal(payload.insights.avgQueueMinutes, 2); // (2 + 1 + 3) / 3
  assert.equal(payload.insights.avgPrepMinutes, 7); // (10 + 4) / 2
  assert.equal(payload.insights.avgRunnerMinutes, 1.5); // (2 + 1) / 2
  assert.equal(payload.insights.avgTotalWaitMinutes, 11); // (15 + 7) / 2
  assert.equal(payload.insights.avgDwellMinutes, 60);
  assert.equal(payload.insights.multiRoundRate, 50);
  assert.equal(payload.insights.extraRoundRevenue, 12.3);
  assert.equal(payload.insights.waiterCallsTotal, 2);
  assert.equal(payload.insights.avgWaiterResponseSec, 60); // (45 + 75) / 2
  assert.equal(payload.insights.hubScans, 4);
  assert.equal(payload.insights.scanToOrderRate, 50); // 2 tabs / 4 scans
  assert.equal(payload.insights.slowestDishes[0].dishName, 'Margherita');
  assert.equal(payload.insights.slowestDishes[0].avgPrepMinutes, 10);
  assert.equal(payload.insights.tablePerformance[0].tableNumber, '5');
  assert.equal(payload.insights.tablePerformance[0].revenue, 33.9);

  // Null VAT rule: if any sold item has vat_rate: null, report.totals.net and vat stay null
  const noVatPayload = buildLiveMonthlyAnalytics({
    period: '2026-10',
    currency: 'EUR',
    venueName: 'NoVAT Cafe',
    locale: 'en',
    sessions: [
      {
        id: 's-nv',
        table_id: 't1',
        table_number: '1',
        floor_name: 'Main Floor',
        guest_count: 1,
        status: 'closed',
        payment_method: 'cash',
        waiter_call_count: 0,
        waiter_ack_count: 0,
        total_waiter_response_sec: 0,
        opened_at: '2026-10-10T12:00:00.000Z',
        closed_at: '2026-10-10T12:30:00.000Z',
      },
    ],
    orders: [
      {
        id: 'o-nv',
        table_id: 't1',
        session_id: 's-nv',
        round_number: 1,
        order_source: 'guest_qr_nfc',
        handled_by_name: '',
        status: 'served',
        subtotal: 15,
        created_at: '2026-10-10T12:05:00.000Z',
        accepted_at: null,
        preparing_started_at: null,
        ready_at: null,
        served_at: null,
      },
    ],
    items: [
      {
        id: 'i-nv',
        order_id: 'o-nv',
        session_id: 's-nv',
        dish_name: 'House Special',
        category: 'Mains',
        quantity: 1,
        unit_price: 15,
        line_total: 15,
        vat_rate: null,
        net_total: null,
        vat_amount: null,
        prep_target_minutes: null,
        created_at: '2026-10-10T12:05:00.000Z',
      },
    ],
    events: [],
  });
  assert.equal(noVatPayload.report.totals.gross, 15);
  assert.equal(noVatPayload.report.totals.net, null);
  assert.equal(noVatPayload.report.totals.vat, null);
});

test('generateDemoLiveAnalytics produces deterministic localized reports in EN, PL, and RU', () => {
  const { generateDemoLiveAnalytics } = load('utils/live/demo-analytics.ts');

  const en1 = generateDemoLiveAnalytics('2026-10', 'en');
  const en2 = generateDemoLiveAnalytics('2026-10', 'en');
  assert.equal(en1.report.totals.gross, en2.report.totals.gross);
  assert.equal(en1.currency, 'EUR');
  assert.ok(en1.report.sourceStats.some(s => s.source === 'QR / NFC Table Order'));
  assert.ok(en1.insights.slowestDishes.length > 0);
  assert.ok(en1.insights.tablePerformance.length > 0);

  const pl = generateDemoLiveAnalytics('2026-10', 'pl');
  assert.equal(pl.currency, 'PLN');
  assert.ok(pl.report.sourceStats.some(s => s.source === 'Zamówienie QR / NFC'));
  assert.ok(pl.report.paymentStats.some(p => p.payment === 'Karta'));
  assert.ok(pl.report.dayOfWeekTrend.some(d => d.day === 'Poniedziałek'));
  assert.ok(Object.values(pl.report.categoryGroups).includes('main'));
  assert.ok(Object.values(pl.report.categoryGroups).includes('drink'));

  const ru = generateDemoLiveAnalytics('2026-10', 'ru');
  assert.equal(ru.currency, 'EUR');
  assert.ok(ru.report.sourceStats.some(s => s.source === 'Заказ по QR / NFC'));
  assert.ok(ru.report.paymentStats.some(p => p.payment === 'Карта'));
  assert.ok(ru.report.dayOfWeekTrend.some(d => d.day === 'Понедельник'));
  assert.ok(Object.values(ru.report.categoryGroups).includes('main'));
  assert.ok(Object.values(ru.report.categoryGroups).includes('drink'));
});
