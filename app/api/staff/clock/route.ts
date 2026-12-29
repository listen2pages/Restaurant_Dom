import { NextRequest } from 'next/server';
import {
  context,
  json,
  failure,
  HttpError,
  readAll,
  ownsUpload,
  signWorkspaceImages,
} from '@/utils/workspace/server';
import { text, numeric } from '@/utils/kitchen/validate';
import { validDate } from '@/utils/workspace/dates';
import {
  ensureStaffClockSettings,
  generateKioskToken,
  isValidPin,
} from '@/utils/staff/clock-server';

function parseIsoTimestamp(raw: unknown, label: string): string {
  if (typeof raw !== 'string' || !raw.trim()) {
    throw new HttpError(`Invalid ${label}.`);
  }
  const ms = Date.parse(raw);
  if (Number.isNaN(ms)) {
    throw new HttpError(`Invalid ${label}.`);
  }
  return new Date(ms).toISOString();
}

export async function GET() {
  try {
    const { supabase, userId } = await context();
    const [settings, members, entries] = await Promise.all([
      ensureStaffClockSettings(supabase, userId),
      readAll((a, b) =>
        supabase
          .from('staff_members')
          .select('*')
          .eq('user_id', userId)
          .order('name', { ascending: true })
          .range(a, b),
      ),
      readAll((a, b) =>
        supabase
          .from('staff_time_entries')
          .select('*')
          .eq('user_id', userId)
          .order('clock_in_at', { ascending: false })
          .range(a, b),
      ),
    ]);

    const signedUrls = await signWorkspaceImages(
      supabase,
      userId,
      members.map(m => m.image_path),
    );

    return json({
      userId,
      settings,
      kioskPath: `/clock/${settings.kiosk_token}`,
      members: members.map(m => ({
        ...m,
        image_url: (m.image_path && signedUrls.get(m.image_path)) || null,
      })),
      entries,
    });
  } catch (error) {
    return failure(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const { supabase, userId } = await context();
    const body = await request.json();
    const action = typeof body?.action === 'string' ? body.action : '';

    if (action === 'set_pin') {
      const memberId = typeof body.member_id === 'string' ? body.member_id.trim() : '';
      if (!memberId) throw new HttpError('Select an employee.');
      const rawPin = body.pin_code === null || body.pin_code === '' ? null : String(body.pin_code).trim();
      if (rawPin !== null && !isValidPin(rawPin)) {
        throw new HttpError('PIN must be exactly 4 digits (0-9).');
      }
      const { data, error } = await supabase
        .from('staff_members')
        .update({ pin_code: rawPin })
        .eq('id', memberId)
        .eq('user_id', userId)
        .select('id, pin_code')
        .maybeSingle();

      if (error || !data) {
        throw new HttpError('Could not save employee PIN.', 409);
      }
      return json({ id: data.id, pin_code: data.pin_code });
    }

    if (action === 'quick_add_member') {
      const name = text(body.name || '', 'Name', 300);
      const position = text(body.position || 'Staff', 'Position', 120) || 'Staff';
      const category = text(body.category || 'Floor', 'Department', 120) || 'Floor';
      const employedOn = validDate(body.employed_on)
        ? String(body.employed_on)
        : new Date().toISOString().slice(0, 10);
      const rawPin = body.pin_code === null || body.pin_code === '' ? null : String(body.pin_code).trim();
      if (!name) throw new HttpError('Enter an employee name.');
      if (rawPin !== null && !isValidPin(rawPin)) {
        throw new HttpError('PIN must be exactly 4 digits (0-9).');
      }
      const imagePath = typeof body.image_path === 'string' && body.image_path ? body.image_path : null;
      if (imagePath && !ownsUpload(imagePath, userId)) {
        throw new HttpError('Invalid image upload.');
      }
      const rateValue =
        body.rate !== undefined && body.rate !== '' && body.rate !== null
          ? numeric(body.rate, 'Hourly rate', false)
          : 0;

      const { data: newId, error: rpcErr } = await supabase.rpc('staff_save_member', {
        p_id: null,
        p_revision: null,
        p_member: {
          name,
          position,
          category,
          employed_on: employedOn,
          image_path: imagePath,
          notes: '',
        },
        p_pay: {
          effective_on: employedOn,
          pay_type: 'hourly',
          rate: rateValue,
        },
      });
      if (rpcErr || !newId) {
        throw new HttpError('Could not add employee.', 409);
      }
      if (rawPin !== null) {
        const { error: pinErr } = await supabase
          .from('staff_members')
          .update({ pin_code: rawPin })
          .eq('id', newId)
          .eq('user_id', userId);
        if (pinErr) throw new HttpError('Employee added, but PIN could not be saved.', 409);
      }
      return json({ id: newId });
    }

    if (action === 'update_settings') {
      const settings = await ensureStaffClockSettings(supabase, userId);
      const nextName =
        typeof body.restaurant_name === 'string'
          ? body.restaurant_name.trim().slice(0, 120)
          : settings.restaurant_name;
      const nextActive =
        typeof body.is_active === 'boolean' ? body.is_active : settings.is_active;

      const { data, error } = await supabase
        .from('staff_clock_settings')
        .update({
          restaurant_name: nextName,
          is_active: nextActive,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', userId)
        .select('*')
        .single();

      if (error || !data) throw new HttpError('Could not update kiosk settings.', 409);
      return json({ settings: data, kioskPath: `/clock/${data.kiosk_token}` });
    }

    if (action === 'regenerate_token') {
      await ensureStaffClockSettings(supabase, userId);
      const nextToken = generateKioskToken();
      const { data, error } = await supabase
        .from('staff_clock_settings')
        .update({
          kiosk_token: nextToken,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', userId)
        .select('*')
        .single();

      if (error || !data) throw new HttpError('Could not reset kiosk link.', 409);
      return json({ settings: data, kioskPath: `/clock/${data.kiosk_token}` });
    }

    if (action === 'manual_clock_in') {
      const memberId = typeof body.member_id === 'string' ? body.member_id.trim() : '';
      if (!memberId) throw new HttpError('Select an employee.');
      const now = new Date();
      const workDate = validDate(body.work_date) ? String(body.work_date) : now.toISOString().slice(0, 10);

      const { data, error } = await supabase
        .from('staff_time_entries')
        .insert({
          user_id: userId,
          member_id: memberId,
          work_date: workDate,
          clock_in_at: now.toISOString(),
          source: 'manual',
          notes: text(body.notes || '', 'Notes', 1000),
        })
        .select('*')
        .single();

      if (error) {
        if (error.code === '23505') {
          throw new HttpError('This employee is already clocked in.', 409);
        }
        throw new HttpError('Could not start shift.', 409);
      }
      return json({ entry: data });
    }

    if (action === 'manual_clock_out') {
      const entryId = typeof body.entry_id === 'string' ? body.entry_id.trim() : '';
      if (!entryId) throw new HttpError('Missing shift entry.');
      const { data: existing, error: findErr } = await supabase
        .from('staff_time_entries')
        .select('*')
        .eq('id', entryId)
        .eq('user_id', userId)
        .is('clock_out_at', null)
        .maybeSingle();

      if (findErr || !existing) {
        throw new HttpError('Open shift not found.', 404);
      }
      const nowIso = new Date().toISOString();
      const startMs = Date.parse(existing.clock_in_at);
      const endMs = Date.parse(nowIso);
      const durationMinutes = Math.max(0, Math.round((endMs - startMs) / 60000));

      const { data, error } = await supabase
        .from('staff_time_entries')
        .update({
          clock_out_at: nowIso,
          duration_minutes: durationMinutes,
          updated_at: nowIso,
        })
        .eq('id', entryId)
        .eq('user_id', userId)
        .select('*')
        .single();

      if (error || !data) throw new HttpError('Could not end shift.', 409);
      return json({ entry: data });
    }

    if (action === 'edit_entry') {
      const entryId = typeof body.entry_id === 'string' ? body.entry_id.trim() : '';
      if (!entryId) throw new HttpError('Missing entry ID.');
      const clockInAt = parseIsoTimestamp(body.clock_in_at, 'clock-in time');
      const clockOutAt =
        body.clock_out_at === null || body.clock_out_at === ''
          ? null
          : parseIsoTimestamp(body.clock_out_at, 'clock-out time');
      const startMs = Date.parse(clockInAt);
      const endMs = clockOutAt ? Date.parse(clockOutAt) : null;
      if (endMs !== null && endMs < startMs) {
        throw new HttpError('Clock-out must be after clock-in.');
      }
      const durationMinutes = endMs === null ? null : Math.max(0, Math.round((endMs - startMs) / 60000));
      const workDate = validDate(body.work_date) ? String(body.work_date) : clockInAt.slice(0, 10);

      const { data, error } = await supabase
        .from('staff_time_entries')
        .update({
          work_date: workDate,
          clock_in_at: clockInAt,
          clock_out_at: clockOutAt,
          duration_minutes: durationMinutes,
          notes: text(body.notes || '', 'Notes', 1000),
          updated_at: new Date().toISOString(),
        })
        .eq('id', entryId)
        .eq('user_id', userId)
        .select('*')
        .single();

      if (error || !data) throw new HttpError('Could not update time entry.', 409);
      return json({ entry: data });
    }

    throw new HttpError('Unsupported action.');
  } catch (error) {
    return failure(error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { supabase, userId } = await context();
    const body = await request.json();
    const entryId = typeof body?.id === 'string' ? body.id.trim() : '';
    if (!entryId) throw new HttpError('Missing time entry ID.');

    const { data, error } = await supabase
      .from('staff_time_entries')
      .delete()
      .eq('id', entryId)
      .eq('user_id', userId)
      .select('id')
      .maybeSingle();

    if (error || !data) {
      throw new HttpError('Could not delete time entry.', 409);
    }
    return json({ success: true });
  } catch (error) {
    return failure(error);
  }
}
