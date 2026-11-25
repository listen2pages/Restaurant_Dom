const { test } = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./helpers/ts-loader.cjs');

const demo = load('utils/demo/server.ts', {
  '@/utils/supabase/admin': { createAdminClient: () => null },
  '@/utils/workspace/server': { readAll: async () => [], signWorkspaceImages: async () => new Map() },
});

test('stripStorageOwner removes private user IDs and upload UUID prefixes', () => {
  const userId = 'fc6fddde-fd2f-475d-aab9-2875187a4cc8';
  assert.equal(
    demo.stripStorageOwner(`${userId}/43c6c1ad-da36-4b51-a2b4-a5164a6629f5--PaymentDetails.csv`, userId),
    'PaymentDetails.csv',
  );
  assert.equal(demo.stripStorageOwner('plain.csv', userId), 'plain.csv');
});

test('sanitizeDemoUpload skips placeholders and strips storage identifiers', () => {
  assert.equal(demo.sanitizeDemoUpload({ id: '1', name: '.emptyFolderPlaceholder' }, 0), null);
  assert.equal(demo.sanitizeDemoUpload({ id: null, name: 'test.csv' }, 0), null);
  const cleaned = demo.sanitizeDemoUpload(
    {
      id: 'obj-1',
      name: '54a1c7e6-db46-4181-9b22-2d37cdd9fced--ItemSelectionDetails.csv',
      metadata: { size: '1194826' },
      created_at: '2026-11-22T14:46:44Z',
    },
    2,
  );
  assert.deepEqual(cleaned, {
    name: 'ItemSelectionDetails.csv',
    path: 'demo-upload-2-ItemSelectionDetails.csv',
    size: 1194826,
    uploaded_at: '2026-11-22T14:46:44Z',
  });
});

test('sanitizeMonthFiles strips user_id prefixes from panel file paths', () => {
  const userId = 'fc6fddde-fd2f-475d-aab9-2875187a4cc8';
  const result = demo.sanitizeMonthFiles(
    {
      sales: {
        name: 'OrderDetails.csv',
        path: `${userId}/c074e68f-b8d8-4e8a-a4e1-47c8ae46b0d2--OrderDetails.csv`,
        size: 425082,
        uploaded_at: '2026-11-22T14:46:45Z',
        sha256: 'abc',
        headers: ['Order Id', 'Total'],
      },
    },
    userId,
  );
  assert.equal(result.sales.path, 'demo/OrderDetails.csv');
  assert.ok(!result.sales.path.includes(userId));
});

test('pickDefaultDemoPeriod prefers 2026-10 when ready and falls back to latest ready report', () => {
  const months = {
    '2026-03': { period: '2026-03', revision: 'r1', report_revision: 'r1', report: { version: 1 } },
    '2026-10': { period: '2026-10', revision: 'r2', report_revision: 'r2', report: { version: 1 } },
  };
  assert.equal(demo.pickDefaultDemoPeriod(months), '2026-10');
  delete months['2026-10'];
  assert.equal(demo.pickDefaultDemoPeriod(months), '2026-03');
  assert.equal(demo.pickDefaultDemoPeriod({}), '2026-10');
});

test('numeric coercion helpers handle strings, numbers and nulls safely', () => {
  assert.equal(demo.toNum('24.5000'), 24.5);
  assert.equal(demo.toNum('bad', 7), 7);
  assert.equal(demo.toNullableNum(null), null);
  assert.equal(demo.toNullableNum(''), null);
  assert.equal(demo.toNullableNum('8.00'), 8);
});

test('demo loaders return empty datasets gracefully when admin client is unavailable', async () => {
  demo.clearDemoCache();
  assert.deepEqual(await demo.loadDemoUploads(), []);
  assert.deepEqual(await demo.loadDemoKitchen(), { items: [], ingredients: [] });
  assert.deepEqual(await demo.loadDemoInventory(), { items: [], movements: [] });
  assert.deepEqual(await demo.loadDemoStaff(), { members: [], shifts: [], rates: [] });
  const panel = await demo.loadDemoPanel();
  assert.deepEqual(panel.months, {});
  assert.equal(panel.defaultPeriod, '2026-10');
});
