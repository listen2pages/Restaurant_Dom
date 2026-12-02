import { createAdminClient } from '@/utils/supabase/admin';
import { readAll, signWorkspaceImages } from '@/utils/workspace/server';
import type { UploadedFile } from '@/utils/uploads';
import type { Month, MonthFiles } from '@/utils/panel/types';
import type { Dish, Ingredient, RecipeLine } from '@/utils/kitchen/math';
import type { InventoryItem, Movement } from '@/utils/inventory/math';
import type { Member, PayRate, Shift } from '@/utils/staff/math';

export const DEFAULT_DEMO_USER_ID = 'fc6fddde-fd2f-475d-aab9-2875187a4cc8';
export const DEFAULT_DEMO_PERIOD = '2026-10';
const CACHE_TTL_MS = 60_000;

type CacheEntry<T> = { value: T; expiresAt: number };
const cache = new Map<string, CacheEntry<unknown>>();

export function getDemoUserId(env: Record<string, string | undefined> = process.env): string {
  return env.DEMO_USER_ID?.trim() || DEFAULT_DEMO_USER_ID;
}

export function clearDemoCache(): void {
  cache.clear();
}

async function cached<T>(key: string, loader: () => Promise<T>): Promise<T> {
  const now = Date.now();
  const hit = cache.get(key) as CacheEntry<T> | undefined;
  if (hit && hit.expiresAt > now) return hit.value;
  const value = await loader();
  cache.set(key, { value, expiresAt: now + CACHE_TTL_MS });
  return value;
}

export function toNum(value: unknown, fallback = 0): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function toNullableNum(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

export function stripStorageOwner(path: string, userId: string): string {
  const prefix = userId + '/';
  const cleaned = path.startsWith(prefix) ? path.slice(prefix.length) : path;
  return cleaned.replace(/^[0-9a-f-]{36}--/i, '');
}

export function sanitizeMonthFiles(files: MonthFiles | null | undefined, userId: string): MonthFiles {
  if (!files || typeof files !== 'object') return {};
  const result: MonthFiles = {};
  for (const [role, file] of Object.entries(files)) {
    if (!file) continue;
    result[role] = {
      name: file.name,
      path: 'demo/' + stripStorageOwner(file.path || file.name, userId),
      size: toNum(file.size, 0),
      uploaded_at: file.uploaded_at || '',
      sha256: file.sha256 || '',
      headers: Array.isArray(file.headers) ? file.headers : [],
    };
  }
  return result;
}

export function sanitizeDemoUpload(
  file: { id?: string | null; name: string; metadata?: Record<string, unknown> | null; created_at?: string | null },
  index: number,
): UploadedFile | null {
  if (!file.id || !file.name || file.name === '.emptyFolderPlaceholder') return null;
  const cleanName = file.name.replace(/^[0-9a-f-]{36}--/i, '');
  return {
    name: cleanName,
    path: `demo-upload-${index}-${cleanName}`,
    size: toNum(file.metadata?.size, 0),
    uploaded_at: file.created_at || '',
  };
}

export function pickDefaultDemoPeriod(months: Record<string, Month>): string {
  const ready = Object.values(months)
    .filter(m => m.report && m.report_revision === m.revision)
    .map(m => m.period)
    .sort();
  if (ready.includes(DEFAULT_DEMO_PERIOD)) return DEFAULT_DEMO_PERIOD;
  return ready.at(-1) || DEFAULT_DEMO_PERIOD;
}

export async function loadDemoUploads(): Promise<UploadedFile[]> {
  return cached('uploads', async () => {
    const supabase = createAdminClient();
    if (!supabase) return [];
    const userId = getDemoUserId();
    const { data, error } = await supabase.storage
      .from('user-uploads')
      .list(userId, { limit: 1000, sortBy: { column: 'created_at', order: 'desc' } });
    if (error || !data) return [];
    return data
      .map((file, index) => sanitizeDemoUpload(file, index))
      .filter((item): item is UploadedFile => item !== null);
  });
}

export type DemoPanelData = {
  months: Record<string, Month>;
  existing: UploadedFile[];
  defaultPeriod: string;
  reportPeriods: string[];
};

export async function loadDemoPanel(): Promise<DemoPanelData> {
  return cached('panel', async () => {
    const supabase = createAdminClient();
    if (!supabase) {
      return { months: {}, existing: [], defaultPeriod: DEFAULT_DEMO_PERIOD, reportPeriods: [] };
    }
    const userId = getDemoUserId();
    const [rows, uploads] = await Promise.all([
      readAll((from, to) =>
        supabase
          .from('panel_months')
          .select('period,revision,files,mapping,report,report_revision,status,error,lease_until,updated_at')
          .eq('user_id', userId)
          .order('period')
          .range(from, to),
      ),
      loadDemoUploads(),
    ]);

    const months: Record<string, Month> = {};
    for (const row of rows) {
      const m = row as Month;
      months[m.period] = {
        period: m.period,
        revision: m.revision,
        files: sanitizeMonthFiles(m.files, userId),
        mapping: m.mapping || null,
        report: m.report || null,
        report_revision: m.report_revision || null,
        status: m.status || 'idle',
        error: m.error || null,
        lease_until: null,
        updated_at: m.updated_at || '',
      };
    }

    const reportPeriods = Object.values(months)
      .filter(m => m.report && m.report_revision === m.revision)
      .map(m => m.period)
      .sort()
      .reverse();

    return {
      months,
      existing: uploads.filter(file => file.name.toLowerCase().endsWith('.csv')),
      defaultPeriod: pickDefaultDemoPeriod(months),
      reportPeriods,
    };
  });
}

export type DemoKitchenData = {
  items: Dish[];
  ingredients: Ingredient[];
};

export async function loadDemoKitchen(): Promise<DemoKitchenData> {
  return cached('kitchen', async () => {
    const supabase = createAdminClient();
    if (!supabase) return { items: [], ingredients: [] };
    const userId = getDemoUserId();
    const [rawItems, rawIngredients, rawLines] = await Promise.all([
      readAll((from, to) =>
        supabase.from('kitchen_items').select('*').eq('user_id', userId).order('id').range(from, to),
      ),
      readAll((from, to) =>
        supabase.from('inventory_items').select('*').eq('user_id', userId).order('id').range(from, to),
      ),
      readAll((from, to) =>
        supabase
          .from('kitchen_recipe_lines')
          .select('dish_id,ingredient_id,quantity,unit')
          .eq('user_id', userId)
          .order('id')
          .range(from, to),
      ),
    ]);

    const signedUrls = await signWorkspaceImages(
      supabase,
      userId,
      rawItems.map(item => (item as { image_path?: string | null }).image_path),
    );

    const linesByDish = new Map<string, RecipeLine[]>();
    for (const row of rawLines) {
      const line = row as { dish_id: string; ingredient_id: string; quantity: unknown; unit: RecipeLine['unit'] };
      const list = linesByDish.get(line.dish_id) || [];
      list.push({
        ingredient_id: line.ingredient_id,
        quantity: toNum(line.quantity, 0),
        unit: line.unit,
      });
      linesByDish.set(line.dish_id, list);
    }

    const items: Dish[] = rawItems.map(row => {
      const item = row as Record<string, unknown>;
      const imagePath = typeof item.image_path === 'string' ? item.image_path : null;
      return {
        id: String(item.id),
        name: String(item.name || ''),
        category: String(item.category || 'Inne'),
        sale_price: toNullableNum(item.sale_price),
        vat: toNullableNum(item.vat),
        prep_minutes: toNullableNum(item.prep_minutes),
        status: String(item.status || 'Aktywny'),
        diet: String(item.diet || ''),
        allergens: Array.isArray(item.allergens) ? item.allergens.map(String) : [],
        description: String(item.description || ''),
        portions: toNum(item.portions, 1) || 1,
        estimated_fields: Array.isArray(item.estimated_fields) ? item.estimated_fields.map(String) : [],
        revision: '',
        image_path: null,
        image_url: (imagePath && signedUrls.get(imagePath)) || null,
        recipe: linesByDish.get(String(item.id)) || [],
      };
    });

    const ingredients: Ingredient[] = rawIngredients.map(row => {
      const ing = row as Record<string, unknown>;
      return {
        id: String(ing.id),
        name: String(ing.name || ''),
        unit: (ing.unit as Ingredient['unit']) || 'kg',
        price: toNullableNum(ing.price),
        price_origin: (ing.price_origin as Ingredient['price_origin']) || 'manual',
        source_url: typeof ing.source_url === 'string' ? ing.source_url : null,
        checked_at: typeof ing.checked_at === 'string' ? ing.checked_at : null,
        revision: '',
      };
    });

    return { items, ingredients };
  });
}

export type DemoInventoryData = {
  items: InventoryItem[];
  movements: Movement[];
};

export async function loadDemoInventory(): Promise<DemoInventoryData> {
  return cached('inventory', async () => {
    const supabase = createAdminClient();
    if (!supabase) return { items: [], movements: [] };
    const userId = getDemoUserId();
    const [rawItems, rawMovements] = await Promise.all([
      readAll((from, to) =>
        supabase.from('inventory_items').select('*').eq('user_id', userId).order('id').range(from, to),
      ),
      readAll((from, to) =>
        supabase
          .from('inventory_movements')
          .select('*')
          .eq('user_id', userId)
          .order('occurred_on', { ascending: false })
          .order('id')
          .range(from, to),
      ),
    ]);

    const signedUrls = await signWorkspaceImages(
      supabase,
      userId,
      rawItems.map(item => (item as { image_path?: string | null }).image_path),
    );

    const items: InventoryItem[] = rawItems.map(row => {
      const i = row as Record<string, unknown>;
      const imagePath = typeof i.image_path === 'string' ? i.image_path : null;
      return {
        id: String(i.id),
        revision: '',
        name: String(i.name || ''),
        kind: (i.kind as InventoryItem['kind']) || 'food',
        purchase_price: toNullableNum(i.purchase_price),
        purchase_quantity: toNum(i.purchase_quantity, 1),
        purchase_unit: (i.purchase_unit as InventoryItem['purchase_unit']) || 'kg',
        units_per_pack: toNum(i.units_per_pack, 1),
        content_quantity: toNum(i.content_quantity, 1),
        content_unit: (i.content_unit as InventoryItem['content_unit']) || 'szt',
        purchase_base_quantity: toNum(i.purchase_base_quantity, 1),
        unit: String(i.unit || 'kg'),
        price: toNullableNum(i.price),
        opening_stock: toNum(i.opening_stock, 0),
        opening_stock_date: typeof i.opening_stock_date === 'string' ? i.opening_stock_date : null,
        description: String(i.description || ''),
        notes: String(i.notes || ''),
        supplier_name: String(i.supplier_name || ''),
        supplier_contact: String(i.supplier_contact || ''),
        image_path: null,
        image_url: (imagePath && signedUrls.get(imagePath)) || null,
        price_origin: typeof i.price_origin === 'string' ? i.price_origin : undefined,
      };
    });

    const movements: Movement[] = rawMovements.map(row => {
      const m = row as Record<string, unknown>;
      return {
        id: String(m.id),
        item_id: String(m.item_id),
        kind: (m.kind as Movement['kind']) || 'order',
        occurred_on: String(m.occurred_on || ''),
        quantity: toNum(m.quantity, 0),
        base_quantity: toNum(m.base_quantity, 0),
        base_unit: String(m.base_unit || 'kg'),
        cost: toNum(m.cost, 0),
        package_label: String(m.package_label || ''),
        notes: String(m.notes || ''),
        created_at: String(m.created_at || ''),
      };
    });

    return { items, movements };
  });
}

export type DemoStaffData = {
  members: Member[];
  shifts: Shift[];
  rates: PayRate[];
};

export async function loadDemoStaff(): Promise<DemoStaffData> {
  return cached('staff', async () => {
    const supabase = createAdminClient();
    if (!supabase) return { members: [], shifts: [], rates: [] };
    const userId = getDemoUserId();
    const [rawMembers, rawShifts, rawRates] = await Promise.all([
      readAll((from, to) =>
        supabase.from('staff_members').select('*').eq('user_id', userId).order('id').range(from, to),
      ),
      readAll((from, to) =>
        supabase.from('staff_shifts').select('*').eq('user_id', userId).order('id').range(from, to),
      ),
      readAll((from, to) =>
        supabase.from('staff_pay_rates').select('*').eq('user_id', userId).order('id').range(from, to),
      ),
    ]);

    const signedUrls = await signWorkspaceImages(
      supabase,
      userId,
      rawMembers.map(member => (member as { image_path?: string | null }).image_path),
    );

    const members: Member[] = rawMembers.map(row => {
      const m = row as Record<string, unknown>;
      const imagePath = typeof m.image_path === 'string' ? m.image_path : null;
      return {
        id: String(m.id),
        revision: '',
        name: String(m.name || ''),
        position: String(m.position || ''),
        category: String(m.category || 'Kuchnia'),
        employed_on: String(m.employed_on || ''),
        image_path: null,
        image_url: (imagePath && signedUrls.get(imagePath)) || null,
        notes: String(m.notes || ''),
      };
    });

    const shifts: Shift[] = rawShifts.map(row => {
      const s = row as Record<string, unknown>;
      return {
        id: String(s.id),
        member_id: String(s.member_id),
        date: String(s.date || ''),
        start_time: String(s.start_time || '09:00').slice(0, 5),
        end_time: String(s.end_time || '17:00').slice(0, 5),
        break_minutes: Math.round(toNum(s.break_minutes, 0)),
        notes: String(s.notes || ''),
      };
    });

    const rates: PayRate[] = rawRates.map(row => {
      const r = row as Record<string, unknown>;
      return {
        id: String(r.id),
        member_id: String(r.member_id),
        effective_on: String(r.effective_on || ''),
        pay_type: r.pay_type === 'monthly' ? 'monthly' : 'hourly',
        rate: toNum(r.rate, 0),
      };
    });

    return { members, shifts, rates };
  });
}
