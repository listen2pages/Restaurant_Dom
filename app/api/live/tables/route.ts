import { NextRequest } from 'next/server';
import { context, failure, HttpError, json } from '@/utils/workspace/server';
import { ensureLiveVenue, loadStaffLiveState, resolveSiteOrigin } from '@/utils/live/server';
import {
  cleanText,
  generateTableToken,
  validateFloorElements,
  validateTableInput,
} from '@/utils/live/validate';

export async function POST(request: NextRequest) {
  try {
    const { supabase, userId } = await context();
    const venue = await ensureLiveVenue(supabase, userId);
    const body = await request.json();

    if (body.action === 'create_table') {
      const table = validateTableInput(body.table);
      let created = false;
      for (let attempt = 0; attempt < 4; attempt++) {
        const token = generateTableToken(table.table_number);
        const { error } = await supabase.from('live_tables').insert({
          user_id: userId,
          venue_id: venue.id,
          token,
          ...table,
        });
        if (!error) {
          created = true;
          break;
        }
        if (error.code === '23505') {
          if (error.message?.includes('table_number')) {
            throw new HttpError(`Table ${table.table_number} already exists.`, 409);
          }
          // Token collision — regenerate and retry
          continue;
        }
        throw new HttpError('Could not create table.', 400);
      }
      if (!created) {
        throw new HttpError(`Table ${table.table_number} already exists.`, 409);
      }
      return json(await loadStaffLiveState(supabase, userId, resolveSiteOrigin(request.url)), 201);
    }

    if (body.action === 'update_table') {
      const tableId = cleanText(body.id, 64);
      if (!/^[0-9a-f-]{36}$/i.test(tableId)) throw new HttpError('Invalid table id.');
      const table = validateTableInput(body.table);
      const patch: Record<string, unknown> = { ...table };
      if (body.regenerate_token === true) {
        patch.token = generateTableToken(table.table_number);
      }
      const { error } = await supabase
        .from('live_tables')
        .update(patch)
        .eq('id', tableId)
        .eq('venue_id', venue.id)
        .eq('user_id', userId);
      if (error) {
        if (error.code === '23505') {
          throw new HttpError(`Table ${table.table_number} already exists.`, 409);
        }
        throw new HttpError('Could not update table.', 400);
      }
      return json(await loadStaffLiveState(supabase, userId, resolveSiteOrigin(request.url)));
    }

    if (body.action === 'save_layout') {
      const positions = Array.isArray(body.tables) ? body.tables : [];
      for (const entry of positions) {
        const id = cleanText(entry?.id, 64);
        if (!/^[0-9a-f-]{36}$/i.test(id)) continue;
        const pos_x = Math.min(96, Math.max(4, Number(entry.pos_x ?? 50)));
        const pos_y = Math.min(94, Math.max(6, Number(entry.pos_y ?? 50)));
        const width = Math.min(32, Math.max(6, Number(entry.width ?? 12)));
        const height = Math.min(32, Math.max(6, Number(entry.height ?? 14)));
        await supabase
          .from('live_tables')
          .update({ pos_x, pos_y, width, height })
          .eq('id', id)
          .eq('venue_id', venue.id)
          .eq('user_id', userId);
      }

      if (body.floor_elements !== undefined) {
        const elements = validateFloorElements(body.floor_elements);
        await supabase
          .from('live_venues')
          .update({ floor_elements: elements })
          .eq('id', venue.id)
          .eq('user_id', userId);
      }

      return json(await loadStaffLiveState(supabase, userId, resolveSiteOrigin(request.url)));
    }

    throw new HttpError('Unsupported table action.');
  } catch (error) {
    return failure(error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { supabase, userId } = await context();
    const venue = await ensureLiveVenue(supabase, userId);
    const body = await request.json();
    const tableId = cleanText(body.id, 64);
    if (!/^[0-9a-f-]{36}$/i.test(tableId)) throw new HttpError('Invalid table id.');

    const { error } = await supabase
      .from('live_tables')
      .delete()
      .eq('id', tableId)
      .eq('venue_id', venue.id)
      .eq('user_id', userId);

    if (error) throw new HttpError('Could not delete table.', 400);
    return json(await loadStaffLiveState(supabase, userId, resolveSiteOrigin(request.url)));
  } catch (error) {
    return failure(error);
  }
}
