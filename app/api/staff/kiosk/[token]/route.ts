import { NextRequest, NextResponse } from 'next/server';
import { validDate } from '@/utils/workspace/dates';
import {
  isValidPin,
  loadKioskPayload,
  resolveKioskContext,
  verifyPinSafe,
} from '@/utils/staff/clock-server';

const pinAttempts = new Map<string, number[]>();

function allowPinAttempt(key: string, maxPerMinute = 12): boolean {
  const now = Date.now();
  const windowStart = now - 60_000;
  const stamps = (pinAttempts.get(key) || []).filter(t => t > windowStart);
  if (stamps.length >= maxPerMinute) {
    pinAttempts.set(key, stamps);
    return false;
  }
  stamps.push(now);
  pinAttempts.set(key, stamps);
  if (pinAttempts.size > 4000) {
    pinAttempts.clear();
  }
  return true;
}

function kioskJson(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { 'Cache-Control': 'private, no-store' },
  });
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ token: string }> },
) {
  try {
    const { token } = await context.params;
    const payload = await loadKioskPayload(token);
    if (!payload) {
      return kioskJson({ error: 'Clock kiosk link is inactive or not found.' }, 404);
    }
    return kioskJson(payload);
  } catch {
    return kioskJson({ error: 'Could not load kiosk.' }, 500);
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ token: string }> },
) {
  try {
    const { token } = await context.params;
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'kiosk';
    const body = await request.json();
    const memberId = typeof body?.member_id === 'string' ? body.member_id.trim() : '';
    const pin = typeof body?.pin === 'string' ? body.pin.trim() : '';

    if (!memberId) {
      return kioskJson({ error: 'Select an employee first.' }, 400);
    }
    if (!isValidPin(pin)) {
      return kioskJson({ error: 'Enter a 4-digit PIN.' }, 400);
    }
    if (!allowPinAttempt(`${ip}:${token}:${memberId}`)) {
      return kioskJson({ error: 'Too many PIN attempts. Please wait a minute.' }, 429);
    }

    const ctx = await resolveKioskContext(token);
    if (!ctx) {
      return kioskJson({ error: 'Clock kiosk link is inactive or not found.' }, 404);
    }

    const { admin, ownerId } = ctx;
    const { data: member, error: memberErr } = await admin
      .from('staff_members')
      .select('id, name, pin_code')
      .eq('id', memberId)
      .eq('user_id', ownerId)
      .maybeSingle();

    if (memberErr || !member) {
      return kioskJson({ error: 'Employee not found.' }, 404);
    }
    if (!member.pin_code) {
      return kioskJson(
        { error: 'No 4-digit PIN set for this employee yet. Set it in Staff → Hours Calculator.' },
        409,
      );
    }
    if (!verifyPinSafe(member.pin_code, pin)) {
      return kioskJson({ error: 'Incorrect PIN. Try again.' }, 401);
    }

    // Check if the employee currently has an open shift
    const { data: openEntry } = await admin
      .from('staff_time_entries')
      .select('id, clock_in_at, work_date')
      .eq('user_id', ownerId)
      .eq('member_id', memberId)
      .is('clock_out_at', null)
      .maybeSingle();

    const now = new Date();
    const nowIso = now.toISOString();

    if (openEntry) {
      const startMs = Date.parse(String(openEntry.clock_in_at));
      const durationMinutes = Math.max(0, Math.round((now.getTime() - startMs) / 60000));
      const { data: closed, error: updateErr } = await admin
        .from('staff_time_entries')
        .update({
          clock_out_at: nowIso,
          duration_minutes: durationMinutes,
          updated_at: nowIso,
        })
        .eq('id', openEntry.id)
        .eq('user_id', ownerId)
        .select('*')
        .single();

      if (updateErr || !closed) {
        return kioskJson({ error: 'Could not complete clock-out. Try again.' }, 500);
      }

      const payload = await loadKioskPayload(token);
      return kioskJson({
        action: 'clock_out',
        memberName: member.name,
        duration_minutes: durationMinutes,
        entry: closed,
        payload,
      });
    }

    const workDate = validDate(body?.work_date)
      ? String(body.work_date)
      : nowIso.slice(0, 10);

    const { data: opened, error: insertErr } = await admin
      .from('staff_time_entries')
      .insert({
        user_id: ownerId,
        member_id: memberId,
        work_date: workDate,
        clock_in_at: nowIso,
        source: 'pin_kiosk',
      })
      .select('*')
      .single();

    if (insertErr || !opened) {
      return kioskJson({ error: 'Could not start shift. Try again.' }, 500);
    }

    const payload = await loadKioskPayload(token);
    return kioskJson({
      action: 'clock_in',
      memberName: member.name,
      entry: opened,
      payload,
    });
  } catch {
    return kioskJson({ error: 'Could not process PIN punch.' }, 500);
  }
}
