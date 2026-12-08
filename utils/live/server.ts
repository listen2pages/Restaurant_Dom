import type { SupabaseClient } from '@supabase/supabase-js';
import { createAdminClient } from '@/utils/supabase/admin';
import { isSubscriber } from '@/utils/supabase/subscription';
import { signWorkspaceImages } from '@/utils/workspace/server';
import type {
  GuestTablePayload,
  LiveDashboardState,
  LiveEventType,
  LiveKitRequest,
  LiveMenuItem,
  LiveOrder,
  LiveOrderItem,
  LiveSession,
  LiveTable,
  LiveVenue,
} from './types';
import {
  computeSessionTotal,
  defaultFloorElements,
  defaultStarterTables,
  randomTokenChars,
  slugifyVenue,
  validateFloorElements,
} from './validate';

export function resolveSiteOrigin(_requestUrl?: string): string {
  void _requestUrl;
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (
    configured &&
    /^https?:\/\//i.test(configured) &&
    !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(configured)
  ) {
    return configured.replace(/\/+$/, '');
  }
  return 'https://restaurantdom.com';
}

export async function ensureLiveVenue(supabase: SupabaseClient, userId: string): Promise<LiveVenue> {
  const { data: existing, error: fetchErr } = await supabase
    .from('live_venues')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (fetchErr) {
    throw new Error('Could not load Live venue configuration.');
  }

  let row = existing;

  if (!row) {
    const { data: profile } = await supabase
      .from('users')
      .select('full_name, email')
      .eq('id', userId)
      .maybeSingle();

    const baseName =
      profile?.full_name?.trim() ||
      profile?.email?.split('@')[0]?.replace(/[._-]+/g, ' ')?.trim() ||
      'My Restaurant';
    const prettyName = baseName.slice(0, 80);

    let inserted = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      const slugBase = slugifyVenue(prettyName, userId.slice(0, 6));
      const slug = attempt === 0 ? slugBase : `${slugBase.slice(0, 48)}-${randomTokenChars(4)}`;
      const { data: created, error: insertErr } = await supabase
        .from('live_venues')
        .insert({
          user_id: userId,
          slug,
          name: prettyName,
          tagline: 'Tap. Eat. Repeat.',
          currency: 'EUR',
          floors: ['Main Floor'],
          floor_elements: defaultFloorElements('Main Floor'),
          is_active: true,
        })
        .select('*')
        .single();

      if (!insertErr && created) {
        inserted = created;
        break;
      }
      if (insertErr && insertErr.code === '23505') {
        // Either slug collision or concurrent venue creation for same user.
        const { data: raceVenue } = await supabase
          .from('live_venues')
          .select('*')
          .eq('user_id', userId)
          .maybeSingle();
        if (raceVenue) {
          inserted = raceVenue;
          break;
        }
        continue;
      }
      throw new Error('Could not create Live venue.');
    }

    if (!inserted) {
      throw new Error('Could not initialize Live venue.');
    }
    row = inserted;

    // Seed 6 starter tables if venue has no tables yet
    const { count } = await supabase
      .from('live_tables')
      .select('id', { count: 'exact', head: true })
      .eq('venue_id', row.id);

    if (!count || count === 0) {
      await supabase.from('live_tables').insert(defaultStarterTables(row.id, userId, 'Main Floor'));
    }
  }

  return mapVenueRow(row, new Map());
}

function mapVenueRow(row: Record<string, unknown>, signedUrls: Map<string, string>): LiveVenue {
  const logoPath = (row.logo_path as string | null) || null;
  const coverPath = (row.cover_path as string | null) || null;
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name || 'My Restaurant'),
    tagline: String(row.tagline || ''),
    currency: String(row.currency || 'EUR'),
    logo_path: logoPath,
    logo_url: (logoPath && signedUrls.get(logoPath)) || null,
    cover_path: coverPath,
    cover_url: (coverPath && signedUrls.get(coverPath)) || null,
    wifi_ssid: String(row.wifi_ssid || ''),
    wifi_password: String(row.wifi_password || ''),
    review_url: String(row.review_url || ''),
    instagram_url: String(row.instagram_url || ''),
    facebook_url: String(row.facebook_url || ''),
    tiktok_url: String(row.tiktok_url || ''),
    floors: Array.isArray(row.floors) && row.floors.length > 0 ? (row.floors as string[]) : ['Main Floor'],
    floor_elements: validateFloorElements(row.floor_elements),
    is_active: Boolean(row.is_active ?? true),
  };
}

function mapTableRow(row: Record<string, unknown>): LiveTable {
  return {
    id: String(row.id),
    venue_id: String(row.venue_id),
    table_number: String(row.table_number),
    label: String(row.label || ''),
    token: String(row.token),
    seats: Number(row.seats || 4),
    shape: (row.shape as LiveTable['shape']) || 'round',
    floor_name: String(row.floor_name || 'Main Floor'),
    pos_x: Number(row.pos_x ?? 50),
    pos_y: Number(row.pos_y ?? 50),
    width: Number(row.width ?? 12),
    height: Number(row.height ?? 14),
    status: (row.status as LiveTable['status']) || 'available',
    reserved_name: String(row.reserved_name || ''),
    reserved_time: String(row.reserved_time || ''),
    created_at: String(row.created_at || ''),
  };
}

function mapSessionRow(row: Record<string, unknown>): LiveSession {
  return {
    id: String(row.id),
    table_id: String(row.table_id),
    table_number: String(row.table_number || ''),
    floor_name: String(row.floor_name || 'Main Floor'),
    session_code: String(row.session_code || ''),
    guest_count: Number(row.guest_count || 2),
    status: (row.status as LiveSession['status']) || 'open',
    waiter_called_at: (row.waiter_called_at as string | null) || null,
    waiter_ack_at: (row.waiter_ack_at as string | null) || null,
    waiter_ack_note: String(row.waiter_ack_note || ''),
    waiter_call_count: Number(row.waiter_call_count || 0),
    waiter_ack_count: Number(row.waiter_ack_count || 0),
    total_waiter_response_sec: Number(row.total_waiter_response_sec || 0),
    bill_requested_at: (row.bill_requested_at as string | null) || null,
    paid_at: (row.paid_at as string | null) || null,
    payment_method: (row.payment_method as LiveSession['payment_method']) || 'counter',
    opened_at: String(row.opened_at || ''),
    closed_at: (row.closed_at as string | null) || null,
    updated_at: String(row.updated_at || ''),
  };
}

function mapOrderRows(
  orders: Array<Record<string, unknown>>,
  items: Array<Record<string, unknown>>,
  tableNumberMap: Map<string, string>,
): LiveOrder[] {
  const byOrder = new Map<string, LiveOrderItem[]>();
  for (const item of items) {
    const orderId = String(item.order_id);
    const list = byOrder.get(orderId) || [];
    list.push({
      id: String(item.id),
      order_id: orderId,
      dish_id: (item.dish_id as string | null) || null,
      dish_name: String(item.dish_name),
      category: String(item.category || 'Other'),
      unit_price: Number(item.unit_price || 0),
      quantity: Number(item.quantity || 1),
      line_total: Number(item.line_total || 0),
      vat_rate: item.vat_rate === null || item.vat_rate === undefined ? null : Number(item.vat_rate),
      net_total: item.net_total === null || item.net_total === undefined ? null : Number(item.net_total),
      vat_amount: item.vat_amount === null || item.vat_amount === undefined ? null : Number(item.vat_amount),
      prep_target_minutes:
        item.prep_target_minutes === null || item.prep_target_minutes === undefined
          ? null
          : Number(item.prep_target_minutes),
      notes: String(item.notes || ''),
    });
    byOrder.set(orderId, list);
  }

  return orders.map(o => ({
    id: String(o.id),
    order_number: Number(o.order_number || 0),
    table_id: String(o.table_id),
    table_number: tableNumberMap.get(String(o.table_id)) || '',
    session_id: String(o.session_id),
    round_number: Number(o.round_number || 1),
    guest_name: String(o.guest_name || ''),
    customer_notes: String(o.customer_notes || ''),
    order_source: (o.order_source as LiveOrder['order_source']) || 'guest_qr_nfc',
    handled_by_name: String(o.handled_by_name || ''),
    status: (o.status as LiveOrder['status']) || 'pending',
    decline_reason: String(o.decline_reason || ''),
    subtotal: Number(o.subtotal || 0),
    accepted_at: (o.accepted_at as string | null) || null,
    preparing_started_at: (o.preparing_started_at as string | null) || null,
    ready_at: (o.ready_at as string | null) || null,
    served_at: (o.served_at as string | null) || null,
    declined_at: (o.declined_at as string | null) || null,
    created_at: String(o.created_at || ''),
    updated_at: String(o.updated_at || ''),
    items: byOrder.get(String(o.id)) || [],
  }));
}

export async function recordLiveEvent(
  client: SupabaseClient,
  input: {
    userId: string;
    venueId: string;
    tableId?: string | null;
    sessionId?: string | null;
    eventType: LiveEventType;
    meta?: Record<string, unknown>;
  },
): Promise<void> {
  try {
    await client.from('live_events').insert({
      user_id: input.userId,
      venue_id: input.venueId,
      table_id: input.tableId || null,
      session_id: input.sessionId || null,
      event_type: input.eventType,
      meta: input.meta || {},
    });
  } catch {
    // Non-blocking telemetry: never interrupt live guest/staff workflows
  }
}

export async function invalidateLiveAnalyticsPeriod(
  client: SupabaseClient,
  userId: string,
  isoDate?: string | null,
): Promise<void> {
  try {
    const d = isoDate ? new Date(isoDate) : new Date();
    if (!Number.isFinite(d.getTime())) return;
    const period = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    await client
      .from('live_analytics_snapshots')
      .delete()
      .eq('user_id', userId)
      .eq('period', period);
  } catch {
    // Best-effort cache invalidation
  }
}

function mergeMenuItems(
  kitchenRows: Array<Record<string, unknown>>,
  controlRows: Array<Record<string, unknown>>,
  signedUrls: Map<string, string>,
): LiveMenuItem[] {
  const controlMap = new Map<string, Record<string, unknown>>();
  for (const c of controlRows) {
    controlMap.set(String(c.dish_id), c);
  }
  return kitchenRows
    .map((dish, idx) => {
      const id = String(dish.id);
      const ctrl = controlMap.get(id);
      const imagePath = (dish.image_path as string | null) || null;
      return {
        id,
        name: String(dish.name),
        category: String(dish.category || 'Other'),
        sale_price: Number(dish.sale_price ?? 0),
        description: String(dish.description || ''),
        allergens: Array.isArray(dish.allergens) ? (dish.allergens as string[]) : [],
        diet: String(dish.diet || ''),
        prep_minutes: dish.prep_minutes === null || dish.prep_minutes === undefined ? null : Number(dish.prep_minutes),
        image_path: imagePath,
        image_url: (imagePath && signedUrls.get(imagePath)) || null,
        is_sold_out: Boolean(ctrl?.is_sold_out ?? false),
        is_visible: ctrl ? Boolean(ctrl.is_visible) : true,
        sort_order: ctrl ? Number(ctrl.sort_order ?? idx) : idx,
        kitchen_status: String(dish.status || 'Aktywny'),
      };
    })
    .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name));
}

export async function loadStaffLiveState(
  supabase: SupabaseClient,
  userId: string,
  siteUrl: string,
): Promise<LiveDashboardState> {
  const ensured = await ensureLiveVenue(supabase, userId);

  const sinceIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const [venueRes, tablesRes, sessionsRes, ordersRes, kitchenRes, controlsRes, kitsRes] = await Promise.all([
    supabase.from('live_venues').select('*').eq('id', ensured.id).single(),
    supabase.from('live_tables').select('*').eq('venue_id', ensured.id).order('created_at', { ascending: true }),
    supabase
      .from('live_sessions')
      .select('*')
      .eq('venue_id', ensured.id)
      .in('status', ['open', 'bill_requested', 'paid'])
      .order('opened_at', { ascending: false }),
    supabase
      .from('live_orders')
      .select('*')
      .eq('venue_id', ensured.id)
      .gte('created_at', sinceIso)
      .order('created_at', { ascending: false })
      .limit(200),
    supabase.from('kitchen_items').select('*').eq('user_id', userId).order('category').order('name'),
    supabase.from('live_menu_controls').select('*').eq('user_id', userId),
    supabase
      .from('live_kit_requests')
      .select('*')
      .eq('venue_id', ensured.id)
      .order('created_at', { ascending: false })
      .limit(20),
  ]);

  const orderRows = (ordersRes.data || []) as Array<Record<string, unknown>>;
  const orderIds = orderRows.map(o => String(o.id));
  const orderItemsRows: Array<Record<string, unknown>> =
    orderIds.length > 0
      ? (((await supabase.from('live_order_items').select('*').in('order_id', orderIds)).data ||
          []) as Array<Record<string, unknown>>)
      : [];

  const venueRaw = (venueRes.data || {}) as Record<string, unknown>;
  const kitchenRows = (kitchenRes.data || []) as Array<Record<string, unknown>>;
  const imagePaths: Array<string | null | undefined> = [
    venueRaw.logo_path as string | null,
    venueRaw.cover_path as string | null,
    ...kitchenRows.map(k => k.image_path as string | null),
  ];

  const signedUrls = await signWorkspaceImages(supabase, userId, imagePaths);
  const venue = mapVenueRow(venueRaw, signedUrls);
  const tables = ((tablesRes.data || []) as Array<Record<string, unknown>>).map(mapTableRow);
  const tableNumberMap = new Map(tables.map(t => [t.id, t.table_number]));
  const sessions = ((sessionsRes.data || []) as Array<Record<string, unknown>>).map(mapSessionRow);
  const orders = mapOrderRows(orderRows, orderItemsRows, tableNumberMap);
  const menu = mergeMenuItems(
    kitchenRows,
    (controlsRes.data || []) as Array<Record<string, unknown>>,
    signedUrls,
  );
  const kitRequests: LiveKitRequest[] = ((kitsRes.data || []) as Array<Record<string, unknown>>).map(k => ({
    id: String(k.id),
    contact_name: String(k.contact_name),
    contact_email: String(k.contact_email),
    contact_phone: String(k.contact_phone || ''),
    shipping_address: String(k.shipping_address),
    city: String(k.city),
    postal_code: String(k.postal_code),
    country: String(k.country),
    table_count: Number(k.table_count || 1),
    notes: String(k.notes || ''),
    status: (k.status as LiveKitRequest['status']) || 'requested',
    created_at: String(k.created_at || ''),
  }));

  return {
    userId,
    siteUrl,
    venue,
    tables,
    sessions,
    orders,
    menu,
    kitRequests,
  };
}

export async function resolvePublicTableContext(venueSlug: string, tableToken: string) {
  const admin = createAdminClient();
  if (!admin) {
    throw new Error('Server configuration incomplete.');
  }

  const cleanSlug = venueSlug.trim().toLowerCase();
  const cleanToken = tableToken.trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$/.test(cleanSlug) || !/^[a-z0-9][a-z0-9-]{4,38}[a-z0-9]$/.test(cleanToken)) {
    return null;
  }

  let { data: venueRow } = await admin
    .from('live_venues')
    .select('*')
    .eq('slug', cleanSlug)
    .eq('is_active', true)
    .maybeSingle();

  // Fallback to permanent slug history so previously written NFC chips keep working even after a venue renames its slug
  if (!venueRow) {
    const { data: historyRow } = await admin
      .from('live_venue_slug_history')
      .select('venue_id')
      .eq('slug_lower', cleanSlug)
      .maybeSingle();

    if (historyRow?.venue_id) {
      const { data: historicalVenue } = await admin
        .from('live_venues')
        .select('*')
        .eq('id', historyRow.venue_id)
        .eq('is_active', true)
        .maybeSingle();
      venueRow = historicalVenue;
    }
  }

  if (!venueRow) return null;

  const ownerId = String(venueRow.user_id);
  const subscribed = await isSubscriber(admin, ownerId);
  if (!subscribed) return null;

  // Strict multi-tenant isolation: table must belong to BOTH this venue_id AND ownerId
  const { data: tableRow } = await admin
    .from('live_tables')
    .select('*')
    .eq('venue_id', venueRow.id)
    .eq('user_id', ownerId)
    .eq('token', cleanToken)
    .maybeSingle();

  if (!tableRow) return null;

  return { admin, venueRow: venueRow as Record<string, unknown>, tableRow: tableRow as Record<string, unknown>, ownerId };
}

export async function loadPublicGuestPayload(
  venueSlug: string,
  tableToken: string,
): Promise<GuestTablePayload | null> {
  const ctx = await resolvePublicTableContext(venueSlug, tableToken);
  if (!ctx) return null;

  const { admin, venueRow, tableRow, ownerId } = ctx;

  const [sessionRes, kitchenRes, controlsRes] = await Promise.all([
    admin
      .from('live_sessions')
      .select('*')
      .eq('table_id', tableRow.id)
      .in('status', ['open', 'bill_requested', 'paid'])
      .maybeSingle(),
    admin.from('kitchen_items').select('*').eq('user_id', ownerId).order('category').order('name'),
    admin.from('live_menu_controls').select('*').eq('user_id', ownerId),
  ]);

  let sessionWithOrders: GuestTablePayload['session'] = null;
  if (sessionRes.data) {
    const sess = mapSessionRow(sessionRes.data as Record<string, unknown>);
    const { data: orderRows } = await admin
      .from('live_orders')
      .select('*')
      .eq('session_id', sess.id)
      .order('round_number', { ascending: true })
      .order('created_at', { ascending: true });

    const ordersList = (orderRows || []) as Array<Record<string, unknown>>;
    const orderIds = ordersList.map(o => String(o.id));
    const orderItems =
      orderIds.length > 0
        ? (((await admin.from('live_order_items').select('*').in('order_id', orderIds)).data ||
            []) as Array<Record<string, unknown>>)
        : [];

    const tableMap = new Map([[String(tableRow.id), String(tableRow.table_number)]]);
    const mappedOrders = mapOrderRows(ordersList, orderItems, tableMap);
    sessionWithOrders = {
      ...sess,
      tab_total: computeSessionTotal(mappedOrders),
      orders: mappedOrders,
    };
  }

  const kitchenRows = (kitchenRes.data || []) as Array<Record<string, unknown>>;
  const signedUrls = await signWorkspaceImages(admin, ownerId, [
    venueRow.logo_path as string | null,
    venueRow.cover_path as string | null,
    ...kitchenRows.map(k => k.image_path as string | null),
  ]);

  const fullVenue = mapVenueRow(venueRow, signedUrls);
  const fullMenu = mergeMenuItems(
    kitchenRows,
    (controlsRes.data || []) as Array<Record<string, unknown>>,
    signedUrls,
  ).filter(item => item.is_visible && item.sale_price >= 0);

  return {
    venue: {
      slug: fullVenue.slug,
      name: fullVenue.name,
      tagline: fullVenue.tagline,
      currency: fullVenue.currency,
      logo_url: fullVenue.logo_url,
      cover_url: fullVenue.cover_url,
      wifi_ssid: fullVenue.wifi_ssid,
      wifi_password: fullVenue.wifi_password,
      review_url: fullVenue.review_url,
      instagram_url: fullVenue.instagram_url,
      facebook_url: fullVenue.facebook_url,
      tiktok_url: fullVenue.tiktok_url,
    },
    table: {
      id: String(tableRow.id),
      table_number: String(tableRow.table_number),
      label: String(tableRow.label || ''),
      token: String(tableRow.token),
      seats: Number(tableRow.seats || 4),
      status: (tableRow.status as LiveTable['status']) || 'available',
    },
    session: sessionWithOrders,
    menu: fullMenu,
  };
}
