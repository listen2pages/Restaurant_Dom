const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { NextRequest } = require('next/server');
const { load } = require('./helpers/ts-loader.cjs');

const liveValidate = load('utils/live/validate.ts');

test('slugifyVenue and generateTableToken produce safe URL segments', () => {
  assert.equal(liveValidate.slugifyVenue("Duke's Pizza & Grill!"), 'duke-s-pizza-grill');
  assert.equal(liveValidate.slugifyVenue('Kraków Bistro'), 'krakow-bistro');
  const token = liveValidate.generateTableToken('5');
  assert.match(token, /^t5-[a-z0-9]{6}$/);
  assert.equal(
    liveValidate.buildTableUrl('https://restaurantdom.com/', 'dukes-pizza', token),
    `https://restaurantdom.com/t/dukes-pizza/${token}`,
  );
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
  assert.equal(plDemo.venue.floors[0], 'Sala główna');
  assert.equal(plDemo.venue.currency, 'PLN');
  assert.equal(plDemo.menu[0].category, 'Pizze');
  assert.equal(ruDemo.venue.floors[0], 'Основной зал');
  assert.equal(ruDemo.menu[0].category, 'Пицца');
  assert.ok(fs.existsSync('app/t/[venue]/[table]/page.tsx'));
});
