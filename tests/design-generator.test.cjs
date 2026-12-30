const { test } = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./helpers/ts-loader.cjs');

const EXPECTED_SLUGS = [
  'coffee-shop-kitchen-layout',
  'assembly-line-kitchen-layout',
  'bakery-kitchen-layout',
  'bbq-restaurant-kitchen-layout',
  'chinese-restaurant-kitchen-layout',
  'fine-dining-restaurant-kitchen-layout',
  'food-truck-interior-design-ideas',
  'food-truck-kitchen-layout',
  'ghost-kitchen-layout',
  'ice-cream-shop-floor-plan',
  'ice-cream-shop-interior-design-ideas',
  'ice-cream-shop-kitchen-layout',
  'indian-restaurant-kitchen-layout',
  'island-style-commercial-kitchen-layout',
  'italian-restaurant-kitchen-layout',
  'mexican-restaurant-interior-design-ideas',
  'pizzeria-kitchen-layout',
  'sandwich-shop-kitchen-layout',
  'sports-bar-interior-design-ideas',
  'sports-bar-kitchen-layout',
  'steakhouse-kitchen-layout',
  'sushi-restaurant-interior-design-ideas',
  'thai-restaurant-interior-design-ideas',
  'zone-style-commercial-kitchen-layout',
  'acoustic-ceiling-panels-for-restaurants',
  'commercial-kitchen-electrical-requirements',
  'type-1-vs-type-2-kitchen-hood',
];

test('all 27 visual layout & design guides are registered with 81 unique PNG placeholders and valid links', () => {
  const { ALL_SEO_PAGES, SEO_GUIDES, SEO_TOOLS, getSeoPageBySlug } = load('utils/seo/catalog.ts');
  assert.equal(SEO_TOOLS.length, 32);
  assert.equal(SEO_GUIDES.length, 74);
  assert.equal(ALL_SEO_PAGES.length, 106);

  const allSlugs = new Set(ALL_SEO_PAGES.map(p => p.slug));
  const seenPngs = new Set();

  for (const slug of EXPECTED_SLUGS) {
    const item = getSeoPageBySlug(slug);
    assert.ok(item, `Missing guide: ${slug}`);
    assert.equal(item.format, 'guide', `${slug} should be a guide`);
    assert.equal(item.stage, '05. Design & Construction', `${slug} stage`);
    assert.equal(item.sections.length, 3, `${slug} should have 3 visual sections`);
    assert.ok(item.aiDesignStudio?.examplePrompt?.trim().length > 30, `${slug} missing example prompt`);

    for (const sec of item.sections) {
      assert.ok(sec.image, `${slug}/${sec.id} missing image placeholder`);
      assert.match(sec.image.filename, /^[a-z0-9-]+\.png$/, `invalid filename: ${sec.image.filename}`);
      assert.ok(!seenPngs.has(sec.image.filename), `duplicate PNG filename: ${sec.image.filename}`);
      seenPngs.add(sec.image.filename);
      assert.ok(sec.image.visualBrief.trim().length > 20, `${slug}/${sec.id} missing visualBrief`);
    }

    for (const rel of item.relatedSlugs) {
      assert.ok(allSlugs.has(rel), `${slug} has broken relatedSlug: ${rel}`);
    }

    const raw = JSON.stringify(item);
    assert.ok(!raw.includes('**'), `${slug} contains literal ** markdown`);
    assert.ok(!raw.includes('`'), `${slug} contains literal backtick`);
    assert.ok(!raw.includes('â€'), `${slug} contains mojibake`);

    const links = [...raw.matchAll(/\[\[([^\]|]+)\|[^\]]+\]\]/g)].map(m => m[1].trim());
    for (const target of links) {
      if (!target.startsWith('/')) {
        assert.ok(allSlugs.has(target), `${slug} has broken inline link: ${target}`);
      }
    }
  }

  assert.equal(seenPngs.size, 81);
});

test('design-quota enforces max 1 free generation per account via RPC and fails closed on errors', async () => {
  const {
    FREE_DESIGN_LIMIT,
    SUBSCRIBER_DAILY_DESIGN_LIMIT,
    claimDesignQuota,
    getDesignQuotaStatus,
    refundDesignQuota,
  } = load('utils/tools/design-quota.ts');

  assert.equal(FREE_DESIGN_LIMIT, 1);
  assert.equal(SUBSCRIBER_DAILY_DESIGN_LIMIT, 20);

  // Stateful mock Supabase RPC + table
  const store = new Map();
  const makeSupabase = (subscribed) => ({
    from: () => ({
      select: () => ({
        eq: (_col, userId) => ({
          maybeSingle: async () => ({ data: store.get(userId) ?? null, error: null }),
        }),
      }),
    }),
    rpc: async (fn, args) => {
      const userId = 'u-free';
      const today = new Date().toISOString().slice(0, 10);
      if (fn === 'claim_design_generation') {
        const current = store.get(userId) ?? { total_count: 0, daily_date: today, daily_count: 0 };
        if (!subscribed) {
          if (current.total_count >= 1) {
            return { data: { allowed: false, subscribed: false, used: current.total_count, limit: 1 }, error: null };
          }
          const next = { total_count: current.total_count + 1, daily_date: today, daily_count: 1 };
          store.set(userId, next);
          return { data: { allowed: true, subscribed: false, used: next.total_count, limit: 1 }, error: null };
        }
        const daily = current.daily_date === today ? current.daily_count : 0;
        if (daily >= args.p_daily_limit) {
          return { data: { allowed: false, subscribed: true, used: daily, limit: args.p_daily_limit }, error: null };
        }
        const next = { total_count: current.total_count + 1, daily_date: today, daily_count: daily + 1 };
        store.set(userId, next);
        return { data: { allowed: true, subscribed: true, used: next.daily_count, limit: args.p_daily_limit }, error: null };
      }
      if (fn === 'refund_design_generation') {
        const current = store.get(userId);
        if (current) {
          store.set(userId, {
            ...current,
            total_count: Math.max(0, current.total_count - 1),
            daily_count: Math.max(0, current.daily_count - 1),
          });
        }
        return { data: null, error: null };
      }
      return { data: null, error: { code: 'PGRST202' } };
    },
  });

  const freeSb = makeSupabase(false);
  const status0 = await getDesignQuotaStatus(freeSb, 'u-free', false, { adminClient: null });
  assert.deepEqual(status0, { subscribed: false, used: 0, limit: 1, remaining: 1 });

  const claim1 = await claimDesignQuota(freeSb, 'u-free', false, 'pizzeria-kitchen-layout', { adminClient: null });
  assert.equal(claim1.allowed, true);
  assert.equal(claim1.used, 1);
  assert.equal(claim1.source, 'rpc');

  // Second attempt must be blocked for free account
  const claim2 = await claimDesignQuota(freeSb, 'u-free', false, 'bakery-kitchen-layout', { adminClient: null });
  assert.equal(claim2.allowed, false);
  assert.equal(claim2.code, 'LIMIT_REACHED');
  assert.equal(claim2.used, 1);

  // Refund restores the credit
  await refundDesignQuota(freeSb, 'u-free', 'rpc', { adminClient: null });
  const statusAfterRefund = await getDesignQuotaStatus(freeSb, 'u-free', false, { adminClient: null });
  assert.equal(statusAfterRefund.remaining, 1);

  // Subscribers can generate beyond 1 up to daily limit
  const subSb = makeSupabase(true);
  const sub1 = await claimDesignQuota(subSb, 'u-free', true, 'bakery-kitchen-layout', { adminClient: null });
  const sub2 = await claimDesignQuota(subSb, 'u-free', true, 'pizzeria-kitchen-layout', { adminClient: null });
  assert.equal(sub1.allowed, true);
  assert.equal(sub2.allowed, true);
  assert.equal(sub2.used, 2);

  // Fail closed when database returns a non-missing error
  const brokenSb = {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: null, error: { code: '50000', message: 'db down' } }),
        }),
      }),
    }),
    rpc: async () => ({ data: null, error: { code: '50000', message: 'db down' } }),
  };
  const brokenStatus = await getDesignQuotaStatus(brokenSb, 'u-err', false, { adminClient: null });
  assert.equal(brokenStatus.remaining, 0);
  const brokenClaim = await claimDesignQuota(brokenSb, 'u-err', false, 'test', { adminClient: null });
  assert.equal(brokenClaim.allowed, false);
  assert.equal(brokenClaim.code, 'UNAVAILABLE');

  // Fail closed when migration missing and no admin client
  const missingSb = {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: null, error: { code: '42P01' } }),
        }),
      }),
    }),
    rpc: async () => ({ data: null, error: { code: 'PGRST202' } }),
  };
  const unavailableClaim = await claimDesignQuota(missingSb, 'u-none', false, 'test', { adminClient: null });
  assert.equal(unavailableClaim.allowed, false);
  assert.equal(unavailableClaim.code, 'UNAVAILABLE');
});

test('design-quota app_metadata fallback enforces max 1 free generation and refund', async () => {
  const { claimDesignQuota, getDesignQuotaStatus, refundDesignQuota } = load('utils/tools/design-quota.ts');

  const metaStore = new Map([['u-meta', {}]]);
  const admin = {
    auth: {
      admin: {
        getUserById: async id => ({
          data: { user: { app_metadata: metaStore.get(id) ?? {} } },
          error: null,
        }),
        updateUserById: async (id, attrs) => {
          metaStore.set(id, { ...attrs.app_metadata });
          return { error: null };
        },
      },
    },
  };
  const missingSb = {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: null, error: { code: '42P01' } }),
        }),
      }),
    }),
    rpc: async () => ({ data: null, error: { code: 'PGRST202' } }),
  };

  const c1 = await claimDesignQuota(missingSb, 'u-meta', false, 'coffee-shop-kitchen-layout', {
    adminClient: admin,
    today: '2026-12-29',
  });
  assert.equal(c1.allowed, true);
  assert.equal(c1.source, 'metadata');

  const c2 = await claimDesignQuota(missingSb, 'u-meta', false, 'coffee-shop-kitchen-layout', {
    adminClient: admin,
    today: '2026-12-29',
  });
  assert.equal(c2.allowed, false);
  assert.equal(c2.code, 'LIMIT_REACHED');

  await refundDesignQuota(missingSb, 'u-meta', 'metadata', {
    adminClient: admin,
    today: '2026-12-29',
  });
  const after = await getDesignQuotaStatus(missingSb, 'u-meta', false, {
    adminClient: admin,
    today: '2026-12-29',
  });
  assert.equal(after.remaining, 1);
});

test('all 106 SEO tools and guides contain zero mojibake encoding artifacts', () => {
  const { ALL_SEO_PAGES } = load('utils/seo/catalog.ts');
  assert.equal(ALL_SEO_PAGES.length, 106);

  const mojibakeRe = /\u00E2\u20AC|\u0102[\u2014\u00B7\u00A9]|\u00C2[\u00B0\u00B7\u00B1\u013D]|\u00E2\u2020|\u00E2\u2030|\u00E2\u0088/;
  for (const page of ALL_SEO_PAGES) {
    const serialized = JSON.stringify(page);
    assert.ok(!mojibakeRe.test(serialized), `Mojibake found in ${page.slug}`);
  }
});

test('all 81 generated guide PNGs resolve with valid dimensions and H1-based unique alt text', () => {
  const { GUIDES_DESIGN_LAYOUT } = load('utils/seo/guides-design-layout.ts');
  const { buildGuideImageAlt, getGuideImageMeta } = load('utils/seo/guide-images.ts');

  let count = 0;
  for (const guide of GUIDES_DESIGN_LAYOUT) {
    const alts = new Set();
    for (const sec of guide.sections) {
      const meta = getGuideImageMeta(sec.image.filename);
      assert.ok(meta, `Missing or unreadable PNG: ${sec.image.filename}`);
      assert.ok(meta.width >= 1000, `Width too small for ${sec.image.filename}: ${meta.width}`);
      assert.ok(meta.height >= 450, `Height too small for ${sec.image.filename}: ${meta.height}`);
      const alt = buildGuideImageAlt(guide.h1, sec.heading);
      assert.ok(alt.startsWith(guide.h1), `Alt must start with H1: ${alt}`);
      assert.ok(!alts.has(alt), `Duplicate alt text in ${guide.slug}: ${alt}`);
      alts.add(alt);
      count += 1;
    }
  }
  assert.equal(count, 81);
});
