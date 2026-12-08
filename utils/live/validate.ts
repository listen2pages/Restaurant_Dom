import type {
  FloorElement,
  FloorElementKind,
  OrderStatus,
  PaymentMethod,
  TableShape,
  TableStatus,
} from './types';

export const ALLOWED_SHAPES: readonly TableShape[] = ['round', 'square', 'rect'];
export const ALLOWED_TABLE_STATUSES: readonly TableStatus[] = ['available', 'reserved', 'occupied', 'blocked'];
export const ALLOWED_ORDER_STATUSES: readonly OrderStatus[] = [
  'pending',
  'accepted',
  'preparing',
  'ready',
  'served',
  'declined',
];
export const ALLOWED_PAYMENT_METHODS: readonly PaymentMethod[] = ['counter', 'cash', 'card'];
export const ALLOWED_FLOOR_KINDS: readonly FloorElementKind[] = ['window', 'wall', 'counter', 'bar', 'entrance'];

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function roundMoney(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function cleanText(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, max);
}

export function cleanHttpUrl(value: unknown, max: number): string {
  const s = cleanText(value, max);
  if (!s) return '';
  try {
    const parsed = new URL(s.startsWith('http://') || s.startsWith('https://') ? s : `https://${s}`);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new Error('URL must start with http:// or https://');
    }
    return parsed.toString().slice(0, max);
  } catch {
    throw new Error('Invalid URL format.');
  }
}

export function slugifyVenue(input: string, fallbackSuffix = ''): string {
  const base = input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const candidate = base.length >= 3 ? base : `venue-${fallbackSuffix || 'live'}`;
  return candidate.replace(/^-+|-+$/g, '').slice(0, 56);
}

export function randomTokenChars(length = 6): string {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  let out = '';
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.getRandomValues) {
    const bytes = new Uint8Array(length);
    globalThis.crypto.getRandomValues(bytes);
    for (let i = 0; i < length; i++) {
      out += alphabet[bytes[i] % alphabet.length];
    }
  } else {
    for (let i = 0; i < length; i++) {
      out += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
  }
  return out;
}

export function generateTableToken(tableNumber: string): string {
  const numPart = tableNumber
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 8) || 'x';
  return `t${numPart}-${randomTokenChars(10)}`;
}

export function computeLineTaxBreakdown(
  lineGross: number,
  vatRate: number | null | undefined,
): { vat_rate: number | null; net_total: number | null; vat_amount: number | null } {
  if (vatRate === null || vatRate === undefined || !Number.isFinite(Number(vatRate))) {
    return { vat_rate: null, net_total: null, vat_amount: null };
  }
  const rate = Math.min(100, Math.max(0, Number(vatRate)));
  const net = roundMoney(lineGross / (1 + rate / 100));
  const vat = roundMoney(lineGross - net);
  return { vat_rate: rate, net_total: net, vat_amount: vat };
}

export function buildTableUrl(origin: string, venueSlug: string, tableToken: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  return `${cleanOrigin}/t/${encodeURIComponent(venueSlug)}/${encodeURIComponent(tableToken)}`;
}

export function formatLiveMoney(amount: number, currency = 'EUR', locale = 'en'): string {
  const safeCurrency = /^[A-Z]{3}$/.test(currency) ? currency : 'EUR';
  const intlLocale = locale === 'pl' ? 'pl-PL' : locale === 'ru' ? 'ru-RU' : 'en-GB';
  try {
    return new Intl.NumberFormat(intlLocale, {
      style: 'currency',
      currency: safeCurrency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number.isFinite(amount) ? amount : 0);
  } catch {
    return `${(Number.isFinite(amount) ? amount : 0).toFixed(2)} ${safeCurrency}`;
  }
}

export function computeSessionTotal(orders: Array<{ status: string; subtotal: number | string }>): number {
  let sum = 0;
  for (const order of orders) {
    if (order.status === 'declined') continue;
    const sub = typeof order.subtotal === 'string' ? Number(order.subtotal) : order.subtotal;
    if (Number.isFinite(sub) && sub > 0) sum += sub;
  }
  return roundMoney(sum);
}

export function computeOccupancy(tables: Array<{ status: TableStatus }>) {
  let available = 0;
  let reserved = 0;
  let occupied = 0;
  let blocked = 0;
  for (const t of tables) {
    if (t.status === 'available') available += 1;
    else if (t.status === 'reserved') reserved += 1;
    else if (t.status === 'occupied') occupied += 1;
    else if (t.status === 'blocked') blocked += 1;
  }
  const activeCapacity = tables.length - blocked;
  const percent = activeCapacity > 0 ? Math.round((occupied / activeCapacity) * 100) : 0;
  return {
    total: tables.length,
    available,
    reserved,
    occupied,
    blocked,
    percent,
  };
}

export function elapsedMinutes(iso: string | null | undefined, nowMs = Date.now()): number {
  if (!iso) return 0;
  const parsed = Date.parse(iso);
  if (!Number.isFinite(parsed)) return 0;
  return Math.max(0, Math.floor((nowMs - parsed) / 60_000));
}

export function validateFloorElements(raw: unknown): FloorElement[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 40).map((item, idx) => {
    const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
    const kind = ALLOWED_FLOOR_KINDS.includes(obj.kind as FloorElementKind)
      ? (obj.kind as FloorElementKind)
      : 'wall';
    return {
      id: cleanText(obj.id, 60) || `el-${idx + 1}`,
      kind,
      label: cleanText(obj.label, 40) || kind[0].toUpperCase() + kind.slice(1),
      floor_name: cleanText(obj.floor_name, 60) || 'Main Floor',
      x: roundMoney(clamp(Number(obj.x ?? 50), 0, 100)),
      y: roundMoney(clamp(Number(obj.y ?? 50), 0, 100)),
      w: roundMoney(clamp(Number(obj.w ?? 18), 4, 60)),
      h: roundMoney(clamp(Number(obj.h ?? 7), 4, 60)),
      vertical: Boolean(obj.vertical),
    };
  });
}

export function validateVenueInput(raw: unknown) {
  if (!raw || typeof raw !== 'object') throw new Error('Invalid venue payload.');
  const v = raw as Record<string, unknown>;
  const name = cleanText(v.name, 120);
  if (!name) throw new Error('Restaurant name is required.');
  const rawSlug = cleanText(v.slug, 60).toLowerCase();
  const slug = rawSlug ? slugifyVenue(rawSlug) : slugifyVenue(name);
  if (!/^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$/.test(slug)) {
    throw new Error('Venue URL slug must be 3-60 lowercase letters, numbers, or hyphens.');
  }
  const currency = cleanText(v.currency, 3).toUpperCase() || 'EUR';
  if (!/^[A-Z]{3}$/.test(currency)) {
    throw new Error('Currency must be a 3-letter ISO code (e.g. EUR, USD, PLN, GBP).');
  }
  const floorsRaw = Array.isArray(v.floors) ? v.floors : ['Main Floor'];
  const floors = [...new Set(floorsRaw.map(f => cleanText(f, 60)).filter(Boolean))].slice(0, 10);
  if (floors.length === 0) floors.push('Main Floor');

  return {
    name,
    slug,
    tagline: cleanText(v.tagline, 160),
    currency,
    wifi_ssid: cleanText(v.wifi_ssid, 120),
    wifi_password: cleanText(v.wifi_password, 120),
    review_url: cleanHttpUrl(v.review_url, 500),
    instagram_url: cleanHttpUrl(v.instagram_url, 300),
    facebook_url: cleanHttpUrl(v.facebook_url, 300),
    tiktok_url: cleanHttpUrl(v.tiktok_url, 300),
    logo_path: v.logo_path === null ? null : cleanText(v.logo_path, 500) || undefined,
    cover_path: v.cover_path === null ? null : cleanText(v.cover_path, 500) || undefined,
    floors,
    floor_elements: v.floor_elements !== undefined ? validateFloorElements(v.floor_elements) : undefined,
    is_active: typeof v.is_active === 'boolean' ? v.is_active : true,
  };
}

export function validateTableInput(raw: unknown) {
  if (!raw || typeof raw !== 'object') throw new Error('Invalid table data.');
  const t = raw as Record<string, unknown>;
  const table_number = cleanText(t.table_number, 20);
  if (!table_number) throw new Error('Table number is required.');
  const seats = Math.round(clamp(Number(t.seats ?? 4), 1, 24));
  const shape = ALLOWED_SHAPES.includes(t.shape as TableShape) ? (t.shape as TableShape) : 'round';
  const status = ALLOWED_TABLE_STATUSES.includes(t.status as TableStatus)
    ? (t.status as TableStatus)
    : 'available';
  const floor_name = cleanText(t.floor_name, 60) || 'Main Floor';
  const pos_x = roundMoney(clamp(Number(t.pos_x ?? 50), 4, 96));
  const pos_y = roundMoney(clamp(Number(t.pos_y ?? 50), 6, 94));
  const width = roundMoney(clamp(Number(t.width ?? (shape === 'rect' ? 16 : 12)), 6, 32));
  const height = roundMoney(clamp(Number(t.height ?? 14), 6, 32));

  return {
    table_number,
    label: cleanText(t.label, 60),
    seats,
    shape,
    floor_name,
    pos_x,
    pos_y,
    width,
    height,
    status,
    reserved_name: cleanText(t.reserved_name, 100),
    reserved_time: cleanText(t.reserved_time, 40),
  };
}

export function validateGuestOrderInput(raw: unknown) {
  if (!raw || typeof raw !== 'object') throw new Error('Invalid order payload.');
  const body = raw as Record<string, unknown>;
  const itemsRaw = body.items;
  if (!Array.isArray(itemsRaw) || itemsRaw.length === 0 || itemsRaw.length > 40) {
    throw new Error('Select between 1 and 40 menu items.');
  }
  const items = itemsRaw.map(entry => {
    if (!entry || typeof entry !== 'object') throw new Error('Invalid order item.');
    const e = entry as Record<string, unknown>;
    const dish_id = cleanText(e.dish_id, 64);
    if (!/^[0-9a-f-]{36}$/i.test(dish_id)) {
      throw new Error('Invalid menu item identifier.');
    }
    const quantity = Math.floor(Number(e.quantity));
    if (!Number.isFinite(quantity) || quantity < 1 || quantity > 99) {
      throw new Error('Item quantity must be between 1 and 99.');
    }
    return {
      dish_id,
      quantity,
      notes: cleanText(e.notes, 300),
    };
  });
  return {
    guest_name: cleanText(body.guest_name, 80),
    customer_notes: cleanText(body.customer_notes, 500),
    guest_count: body.guest_count ? Math.round(clamp(Number(body.guest_count), 1, 30)) : 2,
    items,
  };
}

export function validateKitRequestInput(raw: unknown) {
  if (!raw || typeof raw !== 'object') throw new Error('Invalid starter kit request.');
  const b = raw as Record<string, unknown>;
  const contact_name = cleanText(b.contact_name, 120);
  const contact_email = cleanText(b.contact_email, 200);
  const contact_phone = cleanText(b.contact_phone, 50);
  const shipping_address = cleanText(b.shipping_address, 500);
  const city = cleanText(b.city, 120);
  const postal_code = cleanText(b.postal_code, 30);
  const country = cleanText(b.country, 100);
  const notes = cleanText(b.notes, 500);
  const table_count = Math.floor(Number(b.table_count));

  if (!contact_name) throw new Error('Contact name is required.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact_email)) {
    throw new Error('Please enter a valid email address.');
  }
  if (shipping_address.length < 5) throw new Error('Please enter a full shipping address.');
  if (!city) throw new Error('City is required.');
  if (!postal_code) throw new Error('Postal code is required.');
  if (!country) throw new Error('Country is required.');
  if (!Number.isFinite(table_count) || table_count < 1 || table_count > 200) {
    throw new Error('Table count must be between 1 and 200.');
  }

  return {
    contact_name,
    contact_email,
    contact_phone,
    shipping_address,
    city,
    postal_code,
    country,
    table_count,
    notes,
  };
}

export function defaultFloorElements(floorName = 'Main Floor'): FloorElement[] {
  return [
    { id: 'win-1', kind: 'window', label: 'Window', floor_name: floorName, x: 20, y: 5, w: 22, h: 6 },
    { id: 'wall-1', kind: 'wall', label: 'Wall', floor_name: floorName, x: 46, y: 5, w: 16, h: 6 },
    { id: 'win-2', kind: 'window', label: 'Window', floor_name: floorName, x: 70, y: 5, w: 22, h: 6 },
    { id: 'counter-1', kind: 'counter', label: 'Counter', floor_name: floorName, x: 84, y: 50, w: 7, h: 42, vertical: true },
    { id: 'wall-2', kind: 'wall', label: 'Wall', floor_name: floorName, x: 96, y: 36, w: 5, h: 28, vertical: true },
  ];
}

export function defaultStarterTables(venueId: string, userId: string, floorName = 'Main Floor') {
  const presets: Array<{
    table_number: string;
    seats: number;
    shape: TableShape;
    pos_x: number;
    pos_y: number;
    width: number;
    height: number;
  }> = [
    { table_number: '1', seats: 4, shape: 'rect', pos_x: 20, pos_y: 26, width: 16, height: 14 },
    { table_number: '2', seats: 2, shape: 'square', pos_x: 62, pos_y: 74, width: 12, height: 14 },
    { table_number: '3', seats: 4, shape: 'square', pos_x: 45, pos_y: 26, width: 13, height: 14 },
    { table_number: '4', seats: 2, shape: 'round', pos_x: 45, pos_y: 70, width: 12, height: 14 },
    { table_number: '5', seats: 2, shape: 'round', pos_x: 64, pos_y: 44, width: 12, height: 14 },
    { table_number: '6', seats: 6, shape: 'round', pos_x: 19, pos_y: 66, width: 15, height: 18 },
  ];
  return presets.map(p => ({
    user_id: userId,
    venue_id: venueId,
    table_number: p.table_number,
    label: `Table ${p.table_number}`,
    token: generateTableToken(p.table_number),
    seats: p.seats,
    shape: p.shape,
    floor_name: floorName,
    pos_x: p.pos_x,
    pos_y: p.pos_y,
    width: p.width,
    height: p.height,
    status: 'available' as TableStatus,
    reserved_name: '',
    reserved_time: '',
  }));
}
