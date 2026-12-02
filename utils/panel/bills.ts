import type { PanelBills } from './types';

export const FIXED_BILL_KEYS = ['electricity', 'water_sewer', 'gas', 'trash_recycling'] as const;
export type FixedBillKey = typeof FIXED_BILL_KEYS[number];

const MAX_BILL_AMOUNT = 100_000_000;
const MAX_OTHER_NAME_LENGTH = 80;

function parseBillAmount(value: unknown): number | null {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > MAX_BILL_AMOUNT) {
    throw new Error('Nieprawidłowa kwota rachunku.');
  }
  return Math.round(value * 1000) / 1000;
}

export function validateBills(input: unknown): PanelBills {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Nieprawidłowe dane rachunków.');
  }
  const raw = input as Record<string, unknown>;
  const out: PanelBills = {};
  for (const key of FIXED_BILL_KEYS) {
    if (key in raw) {
      const amount = parseBillAmount(raw[key]);
      if (amount !== null) out[key] = amount;
    }
  }
  if ('other' in raw && raw.other !== undefined && raw.other !== null) {
    if (typeof raw.other !== 'object' || Array.isArray(raw.other)) {
      throw new Error('Nieprawidłowe dane rachunków.');
    }
    const o = raw.other as Record<string, unknown>;
    if (o.name !== undefined && o.name !== null && typeof o.name !== 'string') {
      throw new Error('Nieprawidłowa nazwa rachunku.');
    }
    const name = typeof o.name === 'string' ? o.name.trim() : '';
    if (name.length > MAX_OTHER_NAME_LENGTH) {
      throw new Error('Nazwa rachunku jest zbyt długa.');
    }
    const amount = parseBillAmount(o.amount);
    if (name || amount !== null) {
      out.other = { name, amount };
    }
  }
  if ('include_in_revenue' in raw && raw.include_in_revenue !== undefined) {
    if (typeof raw.include_in_revenue !== 'boolean') {
      throw new Error('Nieprawidłowe dane rachunków.');
    }
    if (raw.include_in_revenue) out.include_in_revenue = true;
  }
  return out;
}

export function sumBills(bills?: PanelBills | null): number {
  if (!bills) return 0;
  const fixed = FIXED_BILL_KEYS.reduce((total, key) => {
    const value = bills[key];
    return total + (typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0);
  }, 0);
  const otherAmount =
    typeof bills.other?.amount === 'number' && Number.isFinite(bills.other.amount) && bills.other.amount > 0
      ? bills.other.amount
      : 0;
  return Math.round((fixed + otherAmount) * 1000) / 1000;
}
