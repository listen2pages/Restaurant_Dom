import { NextRequest } from 'next/server';
import {
  context,
  failure,
  HttpError,
  invalidateWorkspaceImage,
  json,
  ownsUpload,
} from '@/utils/workspace/server';
import { ensureLiveVenue, loadStaffLiveState, resolveSiteOrigin } from '@/utils/live/server';
import {
  cleanText,
  validateFloorElements,
  validateKitRequestInput,
  validateVenueInput,
} from '@/utils/live/validate';

export async function GET(request: NextRequest) {
  try {
    const { supabase, userId } = await context();
    const state = await loadStaffLiveState(supabase, userId, resolveSiteOrigin(request.url));
    return json(state);
  } catch (error) {
    return failure(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const { supabase, userId } = await context();
    const venue = await ensureLiveVenue(supabase, userId);
    const body = await request.json();

    if (body.action === 'update_venue') {
      const validated = validateVenueInput(body.venue);
      if (validated.logo_path && !ownsUpload(validated.logo_path, userId)) {
        throw new HttpError('Invalid logo image.');
      }
      if (validated.cover_path && !ownsUpload(validated.cover_path, userId)) {
        throw new HttpError('Invalid cover image.');
      }

      const patch: Record<string, unknown> = {
        name: validated.name,
        slug: validated.slug,
        tagline: validated.tagline,
        currency: validated.currency,
        wifi_ssid: validated.wifi_ssid,
        wifi_password: validated.wifi_password,
        review_url: validated.review_url,
        instagram_url: validated.instagram_url,
        facebook_url: validated.facebook_url,
        tiktok_url: validated.tiktok_url,
        floors: validated.floors,
        is_active: validated.is_active,
      };
      if (validated.floor_elements !== undefined) {
        patch.floor_elements = validated.floor_elements;
      }
      if (validated.logo_path !== undefined) {
        patch.logo_path = validated.logo_path;
      }
      if (validated.cover_path !== undefined) {
        patch.cover_path = validated.cover_path;
      }

      const { error } = await supabase
        .from('live_venues')
        .update(patch)
        .eq('id', venue.id)
        .eq('user_id', userId);

      if (error) {
        if (error.code === '23505') {
          throw new HttpError('That venue URL slug is already taken. Try a different slug.', 409);
        }
        throw new HttpError('Could not save venue settings.', 400);
      }

      if (validated.logo_path !== undefined && venue.logo_path && venue.logo_path !== validated.logo_path && ownsUpload(venue.logo_path, userId)) {
        invalidateWorkspaceImage(venue.logo_path);
        await supabase.storage.from('workspace-images').remove([venue.logo_path]);
      }
      if (validated.cover_path !== undefined && venue.cover_path && venue.cover_path !== validated.cover_path && ownsUpload(venue.cover_path, userId)) {
        invalidateWorkspaceImage(venue.cover_path);
        await supabase.storage.from('workspace-images').remove([venue.cover_path]);
      }

      const state = await loadStaffLiveState(supabase, userId, resolveSiteOrigin(request.url));
      return json(state);
    }

    if (body.action === 'update_floor_elements') {
      const elements = validateFloorElements(body.floor_elements);
      const floorsRaw = Array.isArray(body.floors) ? body.floors : venue.floors;
      const floors = [...new Set(floorsRaw.map((f: unknown) => cleanText(f, 60)).filter(Boolean))].slice(0, 10);
      if (floors.length === 0) floors.push('Main Floor');

      const { error } = await supabase
        .from('live_venues')
        .update({ floor_elements: elements, floors })
        .eq('id', venue.id)
        .eq('user_id', userId);

      if (error) throw new HttpError('Could not update floor plan layout.', 400);
      const state = await loadStaffLiveState(supabase, userId, resolveSiteOrigin(request.url));
      return json(state);
    }

    if (body.action === 'toggle_menu_item') {
      const dishId = cleanText(body.dish_id, 64);
      if (!/^[0-9a-f-]{36}$/i.test(dishId)) throw new HttpError('Invalid dish id.');

      const { data: existingCtrl } = await supabase
        .from('live_menu_controls')
        .select('*')
        .eq('user_id', userId)
        .eq('dish_id', dishId)
        .maybeSingle();

      const nextSoldOut =
        typeof body.is_sold_out === 'boolean' ? body.is_sold_out : Boolean(existingCtrl?.is_sold_out ?? false);
      const nextVisible =
        typeof body.is_visible === 'boolean' ? body.is_visible : Boolean(existingCtrl?.is_visible ?? true);
      const nextSortOrder =
        typeof body.sort_order === 'number' && Number.isFinite(body.sort_order)
          ? Math.round(body.sort_order)
          : Number(existingCtrl?.sort_order ?? 0);

      const { error } = await supabase.from('live_menu_controls').upsert(
        {
          user_id: userId,
          dish_id: dishId,
          is_sold_out: nextSoldOut,
          is_visible: nextVisible,
          sort_order: nextSortOrder,
        },
        { onConflict: 'user_id,dish_id' },
      );

      if (error) throw new HttpError('Could not update menu availability.', 400);
      const state = await loadStaffLiveState(supabase, userId, resolveSiteOrigin(request.url));
      return json(state);
    }

    if (body.action === 'save_dish') {
      const dish = body.dish || {};
      const name = cleanText(dish.name, 300);
      if (!name) throw new HttpError('Dish name is required.');
      const category = cleanText(dish.category, 100) || 'Mains';
      const salePrice = Number(dish.sale_price);
      if (!Number.isFinite(salePrice) || salePrice < 0 || salePrice > 100000) {
        throw new HttpError('Enter a valid price.');
      }
      const description = cleanText(dish.description, 4000);
      const diet = cleanText(dish.diet, 80);
      const allergens = Array.isArray(dish.allergens)
        ? dish.allergens.map((a: unknown) => cleanText(a, 60)).filter(Boolean).slice(0, 20)
        : [];
      const prepMinutes =
        dish.prep_minutes === null || dish.prep_minutes === '' || dish.prep_minutes === undefined
          ? null
          : Math.max(0, Math.min(600, Number(dish.prep_minutes)));
      const imagePath =
        dish.image_path === null || dish.image_path === undefined
          ? undefined
          : cleanText(dish.image_path, 500) || null;
      if (imagePath && !ownsUpload(imagePath, userId)) {
        throw new HttpError('Invalid dish photo.');
      }

      if (dish.id && /^[0-9a-f-]{36}$/i.test(String(dish.id))) {
        const updatePayload: Record<string, unknown> = {
          name,
          category,
          sale_price: salePrice,
          description,
          diet,
          allergens,
          prep_minutes: Number.isFinite(prepMinutes as number) ? prepMinutes : null,
          revision: crypto.randomUUID(),
        };
        if (imagePath !== undefined) updatePayload.image_path = imagePath;

        const { error } = await supabase
          .from('kitchen_items')
          .update(updatePayload)
          .eq('id', dish.id)
          .eq('user_id', userId);
        if (error) throw new HttpError('Could not update dish.', 400);
      } else {
        const { error } = await supabase.from('kitchen_items').insert({
          user_id: userId,
          name,
          category,
          sale_price: salePrice,
          description,
          diet,
          allergens,
          prep_minutes: Number.isFinite(prepMinutes as number) ? prepMinutes : null,
          status: 'Aktywny',
          portions: 1,
          image_path: imagePath ?? null,
        });
        if (error) throw new HttpError('Could not add menu dish.', 400);
      }

      const state = await loadStaffLiveState(supabase, userId, resolveSiteOrigin(request.url));
      return json(state);
    }

    if (body.action === 'request_kit') {
      const kit = validateKitRequestInput(body.kit);
      const { error } = await supabase.from('live_kit_requests').insert({
        user_id: userId,
        venue_id: venue.id,
        ...kit,
        status: 'requested',
      });
      if (error) throw new HttpError('Could not submit starter kit request.', 400);

      const state = await loadStaffLiveState(supabase, userId, resolveSiteOrigin(request.url));
      return json(state, 201);
    }

    throw new HttpError('Unsupported Live action.');
  } catch (error) {
    return failure(error);
  }
}
