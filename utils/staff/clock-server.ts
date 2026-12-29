import crypto from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { createAdminClient } from '@/utils/supabase/admin';
import { isSubscriber } from '@/utils/supabase/subscription';
import { signWorkspaceImages } from '@/utils/workspace/server';
import { entryMinutes, type StaffClockSettings } from '@/utils/staff/math';

export type KioskMember = {
  id: string;
  name: string;
  position: string;
  category: string;
  image_url: string | null;
  has_pin: boolean;
  active_entry: {
    id: string;
    clock_in_at: string;
    work_date: string;
  } | null;
  today_minutes: number;
};

export type KioskPayload = {
  restaurantName: string;
  serverTime: string;
  members: KioskMember[];
};

export function generateKioskToken(): string {
  return crypto.randomBytes(18).toString('hex');
}

export function isValidPin(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9]{4}$/.test(value);
}

export function verifyPinSafe(expected: string | null | undefined, provided: string): boolean {
  if (!expected || !isValidPin(expected) || !isValidPin(provided)) return false;
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(provided, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function ensureStaffClockSettings(
  supabase: SupabaseClient,
  userId: string,
): Promise<StaffClockSettings> {
  const { data: existing, error: fetchErr } = await supabase
    .from('staff_clock_settings')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (fetchErr) {
    throw new Error('Could not load clock kiosk settings.');
  }
  if (existing) {
    return existing as StaffClockSettings;
  }

  let defaultName = 'Restaurant Dom';
  const { data: venue } = await supabase
    .from('live_venues')
    .select('name')
    .eq('user_id', userId)
    .maybeSingle();
  if (venue?.name?.trim()) {
    defaultName = venue.name.trim().slice(0, 120);
  } else {
    const { data: profile } = await supabase
      .from('users')
      .select('full_name, email')
      .eq('id', userId)
      .maybeSingle();
    const fallback =
      profile?.full_name?.trim() ||
      profile?.email?.split('@')[0]?.replace(/[._-]+/g, ' ')?.trim();
    if (fallback) defaultName = fallback.slice(0, 120);
  }

  for (let attempt = 0; attempt < 4; attempt++) {
    const token = generateKioskToken();
    const { data: created, error: insertErr } = await supabase
      .from('staff_clock_settings')
      .insert({
        user_id: userId,
        kiosk_token: token,
        restaurant_name: defaultName,
        is_active: true,
      })
      .select('*')
      .single();

    if (!insertErr && created) {
      return created as StaffClockSettings;
    }
    if (insertErr?.code === '23505') {
      const { data: raced } = await supabase
        .from('staff_clock_settings')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();
      if (raced) return raced as StaffClockSettings;
      continue;
    }
    throw new Error('Could not create clock kiosk settings.');
  }

  throw new Error('Could not initialize clock kiosk settings.');
}

export async function resolveKioskContext(token: string) {
  if (!token || !/^[a-f0-9]{24,64}$/i.test(token)) return null;
  const admin = createAdminClient();
  if (!admin) return null;

  const { data: settings, error } = await admin
    .from('staff_clock_settings')
    .select('*')
    .eq('kiosk_token', token)
    .eq('is_active', true)
    .maybeSingle();

  if (error || !settings) return null;

  const ownerId = String(settings.user_id);
  const subscribed = await isSubscriber(admin, ownerId).catch(() => false);
  if (!subscribed) return null;

  return {
    admin,
    ownerId,
    settings: settings as StaffClockSettings,
  };
}

export async function loadKioskPayload(token: string): Promise<KioskPayload | null> {
  const ctx = await resolveKioskContext(token);
  if (!ctx) return null;

  const { admin, ownerId, settings } = ctx;
  const now = new Date();
  const sinceIso = new Date(now.getTime() - 36 * 60 * 60 * 1000).toISOString();

  const [membersRes, openRes, recentRes] = await Promise.all([
    admin
      .from('staff_members')
      .select('id, name, position, category, image_path, pin_code')
      .eq('user_id', ownerId)
      .order('name', { ascending: true }),
    admin
      .from('staff_time_entries')
      .select('id, member_id, work_date, clock_in_at, clock_out_at, duration_minutes')
      .eq('user_id', ownerId)
      .is('clock_out_at', null),
    admin
      .from('staff_time_entries')
      .select('id, member_id, work_date, clock_in_at, clock_out_at, duration_minutes')
      .eq('user_id', ownerId)
      .gte('clock_in_at', sinceIso)
      .not('clock_out_at', 'is', null),
  ]);

  if (membersRes.error) return null;

  const rawMembers = membersRes.data || [];
  const signedUrls = await signWorkspaceImages(
    admin,
    ownerId,
    rawMembers.map(m => m.image_path),
  );

  const openByMember = new Map<string, { id: string; clock_in_at: string; work_date: string }>();
  for (const row of openRes.data || []) {
    openByMember.set(String(row.member_id), {
      id: String(row.id),
      clock_in_at: String(row.clock_in_at),
      work_date: String(row.work_date),
    });
  }

  const todayUtc = now.toISOString().slice(0, 10);
  const todayCompletedByMember = new Map<string, number>();
  for (const row of recentRes.data || []) {
    if (String(row.work_date) !== todayUtc) continue;
    const mid = String(row.member_id);
    todayCompletedByMember.set(
      mid,
      (todayCompletedByMember.get(mid) || 0) +
        entryMinutes({
          clock_in_at: String(row.clock_in_at),
          clock_out_at: row.clock_out_at ? String(row.clock_out_at) : null,
          duration_minutes: row.duration_minutes ?? null,
        }),
    );
  }

  const members: KioskMember[] = rawMembers.map(m => ({
    id: String(m.id),
    name: String(m.name),
    position: String(m.position || ''),
    category: String(m.category || ''),
    image_url: (m.image_path && signedUrls.get(m.image_path)) || null,
    has_pin: isValidPin(m.pin_code),
    active_entry: openByMember.get(String(m.id)) || null,
    today_minutes: todayCompletedByMember.get(String(m.id)) || 0,
  }));

  return {
    restaurantName: settings.restaurant_name?.trim() || 'Restaurant Dom',
    serverTime: now.toISOString(),
    members,
  };
}
