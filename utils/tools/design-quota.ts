/**
 * Per-account quota enforcement for the Gemini AI Design Image Generator.
 *
 * Policy:
 *  - Free authenticated accounts: strictly 1 generation total per account.
 *  - Active / trialing Restaurant Dom subscribers: daily safety cap (20/day).
 *
 * Persistence strategy:
 *  1. Primary: atomic Postgres RPC (`claim_design_generation` / `refund_design_generation`)
 *     defined in `supabase/design_image_generations.sql`.
 *  2. Fallback (if migration not yet deployed): server-only `user.app_metadata` via
 *     Supabase Admin API (`createAdminClient()`), which clients cannot tamper with.
 *  3. Fail closed if neither store is available so paid image calls cannot run unthrottled.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { createAdminClient } from '@/utils/supabase/admin';

export const FREE_DESIGN_LIMIT = 1;
export const SUBSCRIBER_DAILY_DESIGN_LIMIT = 20;

const MISSING_DB_CODES = new Set(['PGRST202', '42883', '42P01', 'PGRST205']);

const inFlight = new Set<string>();

export function acquireDesignLock(userId: string): boolean {
  if (inFlight.has(userId)) return false;
  inFlight.add(userId);
  return true;
}

export function releaseDesignLock(userId: string): void {
  inFlight.delete(userId);
}

export function resetDesignLocks(): void {
  inFlight.clear();
}

export interface DesignQuotaStatus {
  subscribed: boolean;
  used: number;
  limit: number;
  remaining: number;
}

export type DesignClaimResult =
  | { allowed: true; subscribed: boolean; used: number; limit: number; source: 'rpc' | 'metadata' }
  | {
      allowed: false;
      code: 'LIMIT_REACHED' | 'DAILY_LIMIT_REACHED' | 'UNAVAILABLE';
      subscribed: boolean;
      used: number;
      limit: number;
      message: string;
    };

type DbLike = Pick<SupabaseClient, 'rpc' | 'from'>;

type AdminLike = {
  auth: {
    admin: {
      getUserById: (id: string) => Promise<{
        data: { user: { app_metadata?: Record<string, unknown> } | null };
        error: { message?: string } | null;
      }>;
      updateUserById: (
        id: string,
        attributes: { app_metadata: Record<string, unknown> },
      ) => Promise<{ error: { message?: string } | null }>;
    };
  };
};

interface QuotaOptions {
  adminClient?: AdminLike | null;
  today?: string;
}

function utcToday(): string {
  return new Date().toISOString().slice(0, 10);
}

function isMissingDbObject(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  return Boolean(error.code && MISSING_DB_CODES.has(error.code));
}

function readMetaCounts(meta: Record<string, unknown>, today: string) {
  const totalCount = Math.max(0, Math.floor(Number(meta.design_generations_used ?? 0) || 0));
  const dailyDate = typeof meta.design_daily_date === 'string' ? meta.design_daily_date : '';
  const rawDaily = Math.max(0, Math.floor(Number(meta.design_daily_count ?? 0) || 0));
  const dailyCount = dailyDate === today ? rawDaily : 0;
  return { totalCount, dailyCount, dailyDate };
}

function resolveAdmin(options?: QuotaOptions): AdminLike | null {
  if (options && 'adminClient' in options) return options.adminClient ?? null;
  return createAdminClient();
}

export async function getDesignQuotaStatus(
  supabase: DbLike,
  userId: string,
  subscribed: boolean,
  options?: QuotaOptions,
): Promise<DesignQuotaStatus> {
  const today = options?.today ?? utcToday();
  const limit = subscribed ? SUBSCRIBER_DAILY_DESIGN_LIMIT : FREE_DESIGN_LIMIT;

  try {
    const { data, error } = await supabase
      .from('design_image_generations')
      .select('total_count, daily_date, daily_count')
      .eq('user_id', userId)
      .maybeSingle();

    if (!error) {
      const row = data as { total_count?: number; daily_date?: string; daily_count?: number } | null;
      const used = subscribed
        ? row?.daily_date === today
          ? Number(row.daily_count ?? 0)
          : 0
        : Number(row?.total_count ?? 0);
      return {
        subscribed,
        used,
        limit,
        remaining: Math.max(0, limit - used),
      };
    }

    if (!isMissingDbObject(error)) {
      return { subscribed, used: limit, limit, remaining: 0 };
    }
  } catch {
    // Fall through to app_metadata fallback
  }

  const admin = resolveAdmin(options);
  if (!admin) {
    return { subscribed, used: 0, limit, remaining: 0 };
  }

  try {
    const { data, error } = await admin.auth.admin.getUserById(userId);
    if (error || !data.user) {
      return { subscribed, used: 0, limit, remaining: 0 };
    }
    const { totalCount, dailyCount } = readMetaCounts(data.user.app_metadata ?? {}, today);
    const used = subscribed ? dailyCount : totalCount;
    return {
      subscribed,
      used,
      limit,
      remaining: Math.max(0, limit - used),
    };
  } catch {
    return { subscribed, used: 0, limit, remaining: 0 };
  }
}

export async function claimDesignQuota(
  supabase: DbLike,
  userId: string,
  subscribed: boolean,
  slug?: string,
  options?: QuotaOptions,
): Promise<DesignClaimResult> {
  const today = options?.today ?? utcToday();
  const limit = subscribed ? SUBSCRIBER_DAILY_DESIGN_LIMIT : FREE_DESIGN_LIMIT;

  try {
    const { data, error } = await supabase.rpc('claim_design_generation', {
      p_daily_limit: SUBSCRIBER_DAILY_DESIGN_LIMIT,
      p_slug: slug ? slug.slice(0, 120) : null,
    });

    if (!error && data && typeof data === 'object') {
      const result = data as {
        allowed?: boolean;
        subscribed?: boolean;
        used?: number;
        limit?: number;
      };
      const effectiveSubscribed = Boolean(result.subscribed ?? subscribed);
      const effectiveLimit = Number(result.limit ?? limit);
      const used = Number(result.used ?? 0);

      if (result.allowed) {
        return {
          allowed: true,
          subscribed: effectiveSubscribed,
          used,
          limit: effectiveLimit,
          source: 'rpc',
        };
      }

      return {
        allowed: false,
        code: effectiveSubscribed ? 'DAILY_LIMIT_REACHED' : 'LIMIT_REACHED',
        subscribed: effectiveSubscribed,
        used,
        limit: effectiveLimit,
        message: effectiveSubscribed
          ? 'You have reached today’s AI design generation limit. Please try again tomorrow.'
          : 'You have used your 1 free AI design generation. Subscribe to Restaurant Dom — the all-in-one small & mid-size restaurant management tool — to keep generating designs.',
      };
    }

    if (error && !isMissingDbObject(error)) {
      return {
        allowed: false,
        code: 'UNAVAILABLE',
        subscribed,
        used: 0,
        limit,
        message: 'Could not verify your AI generation quota right now. Please try again.',
      };
    }
  } catch {
    // Fall through to app_metadata fallback
  }

  const admin = resolveAdmin(options);
  if (!admin) {
    return {
      allowed: false,
      code: 'UNAVAILABLE',
      subscribed,
      used: 0,
      limit,
      message: 'AI design generation quota storage is not configured in this environment.',
    };
  }

  try {
    const { data, error } = await admin.auth.admin.getUserById(userId);
    if (error || !data.user) {
      return {
        allowed: false,
        code: 'UNAVAILABLE',
        subscribed,
        used: 0,
        limit,
        message: 'Could not verify your account quota. Please try again.',
      };
    }

    const meta = { ...(data.user.app_metadata ?? {}) };
    const { totalCount, dailyCount } = readMetaCounts(meta, today);

    if (!subscribed && totalCount >= FREE_DESIGN_LIMIT) {
      return {
        allowed: false,
        code: 'LIMIT_REACHED',
        subscribed: false,
        used: totalCount,
        limit: FREE_DESIGN_LIMIT,
        message:
          'You have used your 1 free AI design generation. Subscribe to Restaurant Dom — the all-in-one small & mid-size restaurant management tool — to keep generating designs.',
      };
    }

    if (subscribed && dailyCount >= SUBSCRIBER_DAILY_DESIGN_LIMIT) {
      return {
        allowed: false,
        code: 'DAILY_LIMIT_REACHED',
        subscribed: true,
        used: dailyCount,
        limit: SUBSCRIBER_DAILY_DESIGN_LIMIT,
        message: 'You have reached today’s AI design generation limit. Please try again tomorrow.',
      };
    }

    const nextTotal = totalCount + 1;
    const nextDaily = dailyCount + 1;
    meta.design_generations_used = nextTotal;
    meta.design_daily_date = today;
    meta.design_daily_count = nextDaily;

    const { error: updateErr } = await admin.auth.admin.updateUserById(userId, {
      app_metadata: meta,
    });
    if (updateErr) {
      return {
        allowed: false,
        code: 'UNAVAILABLE',
        subscribed,
        used: subscribed ? dailyCount : totalCount,
        limit,
        message: 'Could not reserve your AI generation quota. Please try again.',
      };
    }

    return {
      allowed: true,
      subscribed,
      used: subscribed ? nextDaily : nextTotal,
      limit,
      source: 'metadata',
    };
  } catch {
    return {
      allowed: false,
      code: 'UNAVAILABLE',
      subscribed,
      used: 0,
      limit,
      message: 'Could not verify your AI generation quota right now. Please try again.',
    };
  }
}

export async function refundDesignQuota(
  supabase: DbLike,
  userId: string,
  source: 'rpc' | 'metadata',
  options?: QuotaOptions,
): Promise<void> {
  if (source === 'rpc') {
    try {
      await supabase.rpc('refund_design_generation', {});
    } catch {
      // Best-effort refund
    }
    return;
  }

  const admin = resolveAdmin(options);
  if (!admin) return;
  const today = options?.today ?? utcToday();

  try {
    const { data, error } = await admin.auth.admin.getUserById(userId);
    if (error || !data.user) return;
    const meta = { ...(data.user.app_metadata ?? {}) };
    const { totalCount, dailyCount } = readMetaCounts(meta, today);
    meta.design_generations_used = Math.max(0, totalCount - 1);
    meta.design_daily_date = today;
    meta.design_daily_count = Math.max(0, dailyCount - 1);
    await admin.auth.admin.updateUserById(userId, { app_metadata: meta });
  } catch {
    // Best-effort refund
  }
}
