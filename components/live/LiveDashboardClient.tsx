'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BellRing,
  Check,
  ChefHat,
  LayoutGrid,
  QrCode,
  Receipt,
  Settings,
  Smartphone,
  UtensilsCrossed,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import Link, { useLocale } from '@/i18n/navigation';
import LanguageSelector from '@/components/LanguageSelector';
import { createClient } from '@/utils/supabase/client';
import { createDemoLiveState } from '@/utils/live/demo-seed';
import { playBillRequestChime, playNewOrderChime, playWaiterCallChime } from '@/utils/live/sound';
import type {
  FloorElement,
  GuestTablePayload,
  LiveDashboardState,
  LiveOrder,
  LiveSession,
  LiveTable,
  LiveVenue,
  OrderStatus,
  PaymentMethod,
  TableShape,
} from '@/utils/live/types';
import { computeSessionTotal, formatLiveMoney, generateTableToken, roundMoney } from '@/utils/live/validate';
import FloorPlanCanvas from './FloorPlanCanvas';
import GuestTableExperience from './GuestTableExperience';
import LiveMenuManager, { type SaveDishPayload } from './LiveMenuManager';
import OrdersKdsView from './OrdersKdsView';
import QrNfcSetupView from './QrNfcSetupView';
import VenueSettingsView from './VenueSettingsView';
import { getLiveCopy } from './i18n';
import './live.css';

type TabKey = 'floor' | 'orders' | 'menu' | 'qrNfc' | 'settings';

const REALTIME_TABLES = [
  'live_venues',
  'live_tables',
  'live_menu_controls',
  'live_sessions',
  'live_orders',
  'live_order_items',
];

export default function LiveDashboardClient({ mode = 'live' }: { mode?: 'live' | 'demo' }) {
  const locale = useLocale();
  const c = getLiveCopy(locale);

  const [state, setState] = useState<LiveDashboardState | null>(() =>
    mode === 'demo' ? createDemoLiveState('https://restaurantdom.com', locale) : null,
  );
  const [loading, setLoading] = useState(mode === 'live');
  const [error, setError] = useState('');
  const [tab, setTab] = useState<TabKey>('floor');
  const [selectedTableId, setSelectedTableId] = useState<string | null>(mode === 'demo' ? 'demo-t5' : null);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Demo Phone Simulator state (hidden by default; opened via topbar button or table action)
  const [showPhoneSim, setShowPhoneSim] = useState(false);
  const [simTableId, setSimTableId] = useState<string>('demo-t5');
  const [simPhoneIdentity, setSimPhoneIdentity] = useState<'phone1' | 'phone2'>('phone1');
  const demoOrderSeq = useRef(1062);

  // Track previous alerts to trigger audio chimes on newly arrived orders / calls
  const knownPendingIds = useRef<Set<string> | null>(null);
  const knownWaiterKeys = useRef<Set<string> | null>(null);
  const knownBillKeys = useRef<Set<string> | null>(null);

  const checkNewAlerts = useCallback(
    (next: LiveDashboardState) => {
      const pendingIds = new Set(next.orders.filter(o => o.status === 'pending').map(o => o.id));
      const waiterKeys = new Set(
        next.sessions
          .filter(s => s.waiter_called_at && !s.waiter_ack_at)
          .map(s => `${s.id}:${s.waiter_called_at}`),
      );
      const billKeys = new Set(
        next.sessions.filter(s => s.status === 'bill_requested').map(s => `${s.id}:${s.bill_requested_at}`),
      );

      if (knownPendingIds.current && soundEnabled) {
        let newOrder = false;
        for (const id of pendingIds) {
          if (!knownPendingIds.current.has(id)) newOrder = true;
        }
        let newWaiter = false;
        for (const k of waiterKeys) {
          if (!knownWaiterKeys.current?.has(k)) newWaiter = true;
        }
        let newBill = false;
        for (const k of billKeys) {
          if (!knownBillKeys.current?.has(k)) newBill = true;
        }
        if (newOrder) playNewOrderChime();
        else if (newWaiter) playWaiterCallChime();
        else if (newBill) playBillRequestChime();
      }

      knownPendingIds.current = pendingIds;
      knownWaiterKeys.current = waiterKeys;
      knownBillKeys.current = billKeys;
    },
    [soundEnabled],
  );

  const fetchLiveState = useCallback(async () => {
    if (mode !== 'live') return;
    try {
      const res = await fetch('/api/live', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load Live workspace.');
      setState(data);
      setError('');
      checkNewAlerts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connection error.');
    } finally {
      setLoading(false);
    }
  }, [mode, checkNewAlerts]);

  useEffect(() => {
    if (mode === 'live') {
      void fetchLiveState();
    }
  }, [mode, fetchLiveState]);

  // Supabase Realtime subscription in Live Mode
  useEffect(() => {
    if (mode !== 'live' || !state?.userId) return;
    const db = createClient();
    const channel = db.channel(`live-ops-${crypto.randomUUID()}`);
    for (const table of REALTIME_TABLES) {
      channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table, filter: `user_id=eq.${state.userId}` },
        () => {
          void fetchLiveState();
        },
      );
    }
    channel.subscribe();

    const fallbackTimer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void fetchLiveState();
      }
    }, 15_000);

    const onVisible = () => {
      if (document.visibilityState === 'visible') void fetchLiveState();
    };
    window.addEventListener('focus', onVisible);
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      void db.removeChannel(channel);
      clearInterval(fallbackTimer);
      window.removeEventListener('focus', onVisible);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [mode, state?.userId, fetchLiveState]);

  async function mutateApi(url: string, method: 'POST' | 'PATCH' | 'DELETE', body: unknown) {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Operation failed.');
    setState(data);
    checkNewAlerts(data);
    setError('');
  }

  // ---- Action Handlers (Live API OR Interactive Demo State) ----

  async function handleSaveLayout(
    tablePositions: Array<{ id: string; pos_x: number; pos_y: number; width: number; height: number }>,
    elements: FloorElement[],
  ) {
    if (mode === 'live') {
      await mutateApi('/api/live/tables', 'POST', {
        action: 'save_layout',
        tables: tablePositions,
        floor_elements: elements,
      });
      return;
    }
    setState(prev => {
      if (!prev) return prev;
      const posMap = new Map(tablePositions.map(p => [p.id, p]));
      return {
        ...prev,
        venue: { ...prev.venue, floor_elements: elements },
        tables: prev.tables.map(t => {
          const p = posMap.get(t.id);
          return p ? { ...t, pos_x: p.pos_x, pos_y: p.pos_y, width: p.width, height: p.height } : t;
        }),
      };
    });
  }

  async function handleCreateTable(table: {
    table_number: string;
    label: string;
    seats: number;
    shape: TableShape;
    floor_name: string;
    pos_x: number;
    pos_y: number;
    width: number;
    height: number;
  }) {
    if (mode === 'live') {
      await mutateApi('/api/live/tables', 'POST', { action: 'create_table', table });
      return;
    }
    setState(prev => {
      if (!prev) return prev;
      const created: LiveTable = {
        id: `demo-t-${Date.now().toString(36)}`,
        venue_id: prev.venue.id,
        table_number: table.table_number,
        label: table.label,
        token: generateTableToken(table.table_number),
        seats: table.seats,
        shape: table.shape,
        floor_name: table.floor_name,
        pos_x: table.pos_x,
        pos_y: table.pos_y,
        width: table.width,
        height: table.height,
        status: 'available',
        reserved_name: '',
        reserved_time: '',
        created_at: new Date().toISOString(),
      };
      return { ...prev, tables: [...prev.tables, created] };
    });
  }

  async function handleUpdateTable(id: string, patch: Partial<LiveTable>) {
    if (!state) return;
    const target = state.tables.find(t => t.id === id);
    if (!target) return;
    const merged = { ...target, ...patch };
    if (mode === 'live') {
      await mutateApi('/api/live/tables', 'POST', { action: 'update_table', id, table: merged });
      return;
    }
    setState(prev =>
      prev ? { ...prev, tables: prev.tables.map(t => (t.id === id ? merged : t)) } : prev,
    );
  }

  async function handleDeleteTable(id: string) {
    if (mode === 'live') {
      await mutateApi('/api/live/tables', 'DELETE', { id });
      if (selectedTableId === id) setSelectedTableId(null);
      return;
    }
    setState(prev =>
      prev
        ? {
            ...prev,
            tables: prev.tables.filter(t => t.id !== id),
            sessions: prev.sessions.filter(s => s.table_id !== id),
          }
        : prev,
    );
    if (selectedTableId === id) setSelectedTableId(null);
  }

  async function handleOpenSession(tableId: string, guestCount: number) {
    if (mode === 'live') {
      await mutateApi('/api/live/sessions', 'POST', {
        action: 'open_session',
        table_id: tableId,
        guest_count: guestCount,
      });
      return;
    }
    setState(prev => {
      if (!prev) return prev;
      const existing = prev.sessions.find(s => s.table_id === tableId && s.status !== 'closed');
      const now = new Date().toISOString();
      const nextSessions = existing
        ? prev.sessions
        : [
            ...prev.sessions,
            {
              id: `demo-sess-${Date.now().toString(36)}`,
              table_id: tableId,
              session_code: Math.random().toString(36).slice(2, 10),
              guest_count: guestCount,
              status: 'open' as const,
              waiter_called_at: null,
              waiter_ack_at: null,
              waiter_ack_note: '',
              bill_requested_at: null,
              paid_at: null,
              payment_method: 'counter' as const,
              opened_at: now,
              closed_at: null,
              updated_at: now,
            },
          ];
      return {
        ...prev,
        sessions: nextSessions,
        tables: prev.tables.map(t => (t.id === tableId ? { ...t, status: 'occupied' } : t)),
      };
    });
  }

  async function handleAckWaiter(sessionId: string) {
    if (mode === 'live') {
      await mutateApi('/api/live/sessions', 'POST', {
        action: 'ack_waiter',
        session_id: sessionId,
        note: c.floor.waiterAckBtn,
      });
      return;
    }
    setState(prev =>
      prev
        ? {
            ...prev,
            sessions: prev.sessions.map(s =>
              s.id === sessionId
                ? { ...s, waiter_ack_at: new Date().toISOString(), waiter_ack_note: c.floor.waiterAckBtn }
                : s,
            ),
          }
        : prev,
    );
  }

  async function handleDismissWaiter(sessionId: string) {
    if (mode === 'live') {
      await mutateApi('/api/live/sessions', 'POST', { action: 'dismiss_waiter', session_id: sessionId });
      return;
    }
    setState(prev =>
      prev
        ? {
            ...prev,
            sessions: prev.sessions.map(s =>
              s.id === sessionId
                ? { ...s, waiter_called_at: null, waiter_ack_at: null, waiter_ack_note: '' }
                : s,
            ),
          }
        : prev,
    );
  }

  async function handleMarkPaid(sessionId: string, method: PaymentMethod) {
    if (mode === 'live') {
      await mutateApi('/api/live/sessions', 'POST', {
        action: 'mark_paid',
        session_id: sessionId,
        payment_method: method,
      });
      return;
    }
    setState(prev =>
      prev
        ? {
            ...prev,
            sessions: prev.sessions.map(s =>
              s.id === sessionId
                ? {
                    ...s,
                    status: 'paid',
                    paid_at: new Date().toISOString(),
                    payment_method: method,
                    waiter_called_at: null,
                    waiter_ack_at: null,
                  }
                : s,
            ),
          }
        : prev,
    );
  }

  async function handleCloseTable(tableId: string, sessionId?: string) {
    if (mode === 'live') {
      await mutateApi('/api/live/sessions', 'POST', {
        action: 'close_table',
        table_id: tableId,
        session_id: sessionId,
      });
      return;
    }
    setState(prev =>
      prev
        ? {
            ...prev,
            sessions: prev.sessions.filter(s => s.table_id !== tableId),
            tables: prev.tables.map(t =>
              t.id === tableId ? { ...t, status: 'available', reserved_name: '', reserved_time: '' } : t,
            ),
          }
        : prev,
    );
  }

  async function handleUpdateOrderStatus(orderId: string, status: OrderStatus) {
    if (mode === 'live') {
      await mutateApi('/api/live/orders', 'PATCH', { order_id: orderId, status });
      return;
    }
    setState(prev =>
      prev
        ? {
            ...prev,
            orders: prev.orders.map(o =>
              o.id === orderId ? { ...o, status, updated_at: new Date().toISOString() } : o,
            ),
          }
        : prev,
    );
  }

  async function handleAddOrderInternal(
    tableId: string,
    items: Array<{ dish_id: string; quantity: number; notes: string }>,
    guestName: string,
    customerNotes: string,
    asStaff: boolean,
  ) {
    if (mode === 'live') {
      await mutateApi('/api/live/sessions', 'POST', {
        action: 'add_staff_order',
        table_id: tableId,
        items,
        guest_name: guestName,
        customer_notes: customerNotes,
      });
      return;
    }

    setState(prev => {
      if (!prev) return prev;
      const table = prev.tables.find(t => t.id === tableId);
      if (!table) return prev;
      const now = new Date().toISOString();
      let session = prev.sessions.find(s => s.table_id === tableId && s.status !== 'closed');
      let nextSessions = prev.sessions;
      if (!session) {
        session = {
          id: `demo-sess-${Date.now().toString(36)}`,
          table_id: tableId,
          session_code: Math.random().toString(36).slice(2, 10),
          guest_count: 2,
          status: 'open',
          waiter_called_at: null,
          waiter_ack_at: null,
          waiter_ack_note: '',
          bill_requested_at: null,
          paid_at: null,
          payment_method: 'counter',
          opened_at: now,
          closed_at: null,
          updated_at: now,
        };
        nextSessions = [...prev.sessions, session];
      } else if (session.status === 'bill_requested') {
        session = { ...session, status: 'open', updated_at: now };
        nextSessions = prev.sessions.map(s => (s.id === session!.id ? session! : s));
      }

      const prevRounds = prev.orders.filter(o => o.session_id === session!.id);
      const roundNumber = prevRounds.reduce((m, o) => Math.max(m, o.round_number), 0) + 1;
      const orderId = `demo-ord-${Date.now().toString(36)}`;
      const orderNumber = demoOrderSeq.current++;

      const resolvedItems = items.map((entry, idx) => {
        const dish = prev.menu.find(d => d.id === entry.dish_id);
        const price = dish ? dish.sale_price : 0;
        return {
          id: `${orderId}-i-${idx}`,
          order_id: orderId,
          dish_id: entry.dish_id,
          dish_name: dish?.name || 'Item',
          unit_price: price,
          quantity: entry.quantity,
          line_total: roundMoney(price * entry.quantity),
          notes: entry.notes,
        };
      });

      const subtotal = roundMoney(resolvedItems.reduce((sum, i) => sum + i.line_total, 0));
      const newOrder: LiveOrder = {
        id: orderId,
        order_number: orderNumber,
        table_id: tableId,
        table_number: table.table_number,
        session_id: session.id,
        round_number: roundNumber,
        guest_name: guestName,
        customer_notes: customerNotes,
        status: asStaff ? 'accepted' : 'pending',
        decline_reason: '',
        subtotal,
        created_at: now,
        updated_at: now,
        items: resolvedItems,
      };

      if (!asStaff && soundEnabled) {
        playNewOrderChime();
      }

      return {
        ...prev,
        sessions: nextSessions,
        orders: [newOrder, ...prev.orders],
        tables: prev.tables.map(t => (t.id === tableId ? { ...t, status: 'occupied' } : t)),
      };
    });
  }

  async function handleToggleMenuItem(dishId: string, patch: { is_sold_out?: boolean; is_visible?: boolean }) {
    if (mode === 'live') {
      await mutateApi('/api/live', 'POST', { action: 'toggle_menu_item', dish_id: dishId, ...patch });
      return;
    }
    setState(prev =>
      prev
        ? {
            ...prev,
            menu: prev.menu.map(m => (m.id === dishId ? { ...m, ...patch } : m)),
          }
        : prev,
    );
  }

  async function handleSaveDish(dish: SaveDishPayload) {
    if (mode === 'live') {
      await mutateApi('/api/live', 'POST', { action: 'save_dish', dish });
      return;
    }
    setState(prev => {
      if (!prev) return prev;
      if (dish.id) {
        return {
          ...prev,
          menu: prev.menu.map(m =>
            m.id === dish.id
              ? {
                  ...m,
                  name: dish.name,
                  category: dish.category,
                  sale_price: dish.sale_price,
                  description: dish.description,
                  diet: dish.diet,
                  allergens: dish.allergens,
                  prep_minutes: dish.prep_minutes,
                }
              : m,
          ),
        };
      }
      return {
        ...prev,
        menu: [
          ...prev.menu,
          {
            id: crypto.randomUUID(),
            name: dish.name,
            category: dish.category,
            sale_price: dish.sale_price,
            description: dish.description,
            diet: dish.diet,
            allergens: dish.allergens,
            prep_minutes: dish.prep_minutes,
            image_path: null,
            image_url: null,
            is_sold_out: false,
            is_visible: true,
            sort_order: prev.menu.length + 1,
            kitchen_status: 'Active',
          },
        ],
      };
    });
  }

  async function handleSaveVenue(patch: Partial<LiveVenue>) {
    if (mode === 'live') {
      await mutateApi('/api/live', 'POST', { action: 'update_venue', venue: patch });
      return;
    }
    setState(prev => (prev ? { ...prev, venue: { ...prev.venue, ...patch } } : prev));
  }

  async function handleSubmitKitRequest(kit: {
    contact_name: string;
    contact_email: string;
    contact_phone: string;
    shipping_address: string;
    city: string;
    postal_code: string;
    country: string;
    table_count: number;
    notes: string;
  }) {
    if (mode === 'live') {
      await mutateApi('/api/live', 'POST', { action: 'request_kit', kit });
      return;
    }
    setState(prev =>
      prev
        ? {
            ...prev,
            kitRequests: [
              {
                id: `demo-kit-${Date.now().toString(36)}`,
                ...kit,
                status: 'requested',
                created_at: new Date().toISOString(),
              },
              ...prev.kitRequests,
            ],
          }
        : prev,
    );
  }

  // Demo Guest Phone Simulator callbacks
  async function handleSimCallWaiter(tableId: string) {
    setState(prev => {
      if (!prev) return prev;
      const now = new Date().toISOString();
      const existing = prev.sessions.find(s => s.table_id === tableId && s.status !== 'closed');
      let nextSessions: LiveSession[];
      if (existing) {
        nextSessions = prev.sessions.map(s =>
          s.id === existing.id ? { ...s, waiter_called_at: now, waiter_ack_at: null, waiter_ack_note: '' } : s,
        );
      } else {
        nextSessions = [
          ...prev.sessions,
          {
            id: `demo-sess-${Date.now().toString(36)}`,
            table_id: tableId,
            session_code: Math.random().toString(36).slice(2, 10),
            guest_count: 2,
            status: 'open',
            waiter_called_at: now,
            waiter_ack_at: null,
            waiter_ack_note: '',
            bill_requested_at: null,
            paid_at: null,
            payment_method: 'counter',
            opened_at: now,
            closed_at: null,
            updated_at: now,
          },
        ];
      }
      if (soundEnabled) playWaiterCallChime();
      return {
        ...prev,
        sessions: nextSessions,
        tables: prev.tables.map(t => (t.id === tableId ? { ...t, status: 'occupied' } : t)),
      };
    });
  }

  async function handleSimRequestBill(tableId: string) {
    setState(prev => {
      if (!prev) return prev;
      const now = new Date().toISOString();
      const existing = prev.sessions.find(s => s.table_id === tableId && s.status !== 'closed');
      let nextSessions: LiveSession[];
      if (existing) {
        nextSessions = prev.sessions.map(s =>
          s.id === existing.id ? { ...s, status: 'bill_requested', bill_requested_at: now } : s,
        );
      } else {
        nextSessions = [
          ...prev.sessions,
          {
            id: `demo-sess-${Date.now().toString(36)}`,
            table_id: tableId,
            session_code: Math.random().toString(36).slice(2, 10),
            guest_count: 2,
            status: 'bill_requested',
            waiter_called_at: null,
            waiter_ack_at: null,
            waiter_ack_note: '',
            bill_requested_at: now,
            paid_at: null,
            payment_method: 'counter',
            opened_at: now,
            closed_at: null,
            updated_at: now,
          },
        ];
      }
      if (soundEnabled) playBillRequestChime();
      return { ...prev, sessions: nextSessions };
    });
  }

  // Computed metrics
  const pendingOrders = useMemo(() => (state?.orders || []).filter(o => o.status === 'pending'), [state?.orders]);
  const activeWaiterCalls = useMemo(
    () => (state?.sessions || []).filter(s => s.waiter_called_at && !s.waiter_ack_at),
    [state?.sessions],
  );
  const billCalls = useMemo(
    () => (state?.sessions || []).filter(s => s.status === 'bill_requested'),
    [state?.sessions],
  );

  const openTabsTotal = useMemo(() => {
    if (!state) return 0;
    const activeIds = new Set(state.sessions.filter(s => s.status !== 'closed').map(s => s.id));
    return computeSessionTotal(state.orders.filter(o => activeIds.has(o.session_id)));
  }, [state]);

  // Build GuestTablePayload for Demo Phone Simulator
  const simPayload = useMemo<GuestTablePayload | null>(() => {
    if (mode !== 'demo' || !state) return null;
    const table = state.tables.find(t => t.id === simTableId) || state.tables[0];
    if (!table) return null;
    const sess = state.sessions.find(s => s.table_id === table.id && s.status !== 'closed') || null;
    const sessOrders = sess
      ? state.orders
          .filter(o => o.session_id === sess.id)
          .sort((a, b) => a.round_number - b.round_number || Date.parse(a.created_at) - Date.parse(b.created_at))
      : [];
    return {
      venue: {
        slug: state.venue.slug,
        name: state.venue.name,
        tagline: state.venue.tagline,
        currency: state.venue.currency,
        logo_url: state.venue.logo_url,
        cover_url: state.venue.cover_url,
        wifi_ssid: state.venue.wifi_ssid,
        wifi_password: state.venue.wifi_password,
        review_url: state.venue.review_url,
        instagram_url: state.venue.instagram_url,
        facebook_url: state.venue.facebook_url,
        tiktok_url: state.venue.tiktok_url,
      },
      table: {
        id: table.id,
        table_number: table.table_number,
        label: table.label,
        token: table.token,
        seats: table.seats,
        status: table.status,
      },
      session: sess
        ? {
            ...sess,
            tab_total: computeSessionTotal(sessOrders),
            orders: sessOrders,
          }
        : null,
      menu: state.menu.filter(m => m.is_visible),
    };
  }, [mode, state, simTableId]);

  if (loading || !state) {
    return (
      <div className="live-app" style={{ alignItems: 'center', justifyContent: 'center', padding: 32 }}>
        <div style={{ textAlign: 'center', color: '#475569' }}>
          <div className="live-pulse-pill" style={{ marginBottom: 12 }}>
            <span className="live-pulse-dot" /> Restaurant Dom Live
          </div>
          <p style={{ margin: 0, fontWeight: 600 }}>{error || c.loadingLive}</p>
        </div>
      </div>
    );
  }

  const tableById = new Map(state.tables.map(t => [t.id, t]));
  const totalAlerts = pendingOrders.length + activeWaiterCalls.length + billCalls.length;

  return (
    <div className="live-app">
      {mode === 'demo' && (
        <div className="live-demo-bar">
          <span>{c.demoBanner}</span>
          <Link href="/pricing">
            {c.demoCta} <ArrowRight size={13} />
          </Link>
        </div>
      )}

      {/* Top Operational Bar */}
      <header className="live-topbar">
        <div className="live-brand">
          <div className="live-brand-badge">
            {state.venue.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={state.venue.logo_url} alt={state.venue.name} />
            ) : (
              state.venue.name.slice(0, 1).toUpperCase()
            )}
          </div>
          <div className="live-brand-text">
            <strong>
              {state.venue.name}
              <span className="live-pulse-pill">
                <span className="live-pulse-dot" />
                {state.venue.is_active ? c.liveBadge : c.offlineBadge}
              </span>
            </strong>
            <small>{c.brandSub}</small>
          </div>
        </div>

        <nav className="live-nav-tabs" aria-label="Live sections">
          <button
            type="button"
            className={`live-nav-tab ${tab === 'floor' ? 'active' : ''}`}
            onClick={() => setTab('floor')}
          >
            <LayoutGrid size={15} />
            <span>{c.tabs.floor}</span>
            {activeWaiterCalls.length + billCalls.length > 0 && (
              <span className="live-nav-badge" style={{ background: '#f59e0b' }}>
                {activeWaiterCalls.length + billCalls.length}
              </span>
            )}
          </button>
          <button
            type="button"
            className={`live-nav-tab ${tab === 'orders' ? 'active' : ''}`}
            onClick={() => setTab('orders')}
          >
            <ChefHat size={15} />
            <span>{c.tabs.orders}</span>
            {pendingOrders.length > 0 && <span className="live-nav-badge">{pendingOrders.length}</span>}
          </button>
          <button
            type="button"
            className={`live-nav-tab ${tab === 'menu' ? 'active' : ''}`}
            onClick={() => setTab('menu')}
          >
            <UtensilsCrossed size={15} />
            <span>{c.tabs.menu}</span>
          </button>
          <button
            type="button"
            className={`live-nav-tab ${tab === 'qrNfc' ? 'active' : ''}`}
            onClick={() => setTab('qrNfc')}
          >
            <QrCode size={15} />
            <span>{c.tabs.qrNfc}</span>
          </button>
          <button
            type="button"
            className={`live-nav-tab ${tab === 'settings' ? 'active' : ''}`}
            onClick={() => setTab('settings')}
          >
            <Settings size={15} />
            <span>{c.tabs.settings}</span>
          </button>
        </nav>

        <div className="live-topbar-right">
          {mode === 'demo' && (
            <button
              type="button"
              className={`live-btn live-btn-sm ${!showPhoneSim ? 'live-btn-coral' : ''}`}
              onClick={() => setShowPhoneSim(v => !v)}
            >
              <Smartphone size={14} />
              <span>{showPhoneSim ? c.hidePhoneSim : c.openPhoneSim}</span>
            </button>
          )}
          <button
            type="button"
            className="live-btn live-btn-sm"
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              if (next) playNewOrderChime();
            }}
            title={soundEnabled ? c.soundOn : c.soundOff}
          >
            {soundEnabled ? <Volume2 size={14} color="#16a34a" /> : <VolumeX size={14} color="#94a3b8" />}
          </button>
          <LanguageSelector />
        </div>
      </header>

      {error && (
        <div
          style={{
            margin: '12px 18px 0',
            padding: '10px 14px',
            borderRadius: 10,
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#991b1b',
            fontSize: 13,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>{error}</span>
          <button type="button" onClick={() => setError('')} style={{ background: 'none', border: 0, cursor: 'pointer' }}>
            <X size={15} />
          </button>
        </div>
      )}

      {/* Main Content + Optional Demo Phone Simulator */}
      <div className="live-shell-body">
        <main className="live-main-area">
          {mode === 'demo' && <h1 className="sr-only">{c.demoH1}</h1>}
          {/* Live KPI Bar */}
          <div className="live-kpi-strip">
            <div className="live-kpi-card">
              <div>
                <span>{c.floor.activeTabs}</span>
                <strong>
                  {state.sessions.filter(s => s.status !== 'closed').length} / {state.tables.length}
                </strong>
              </div>
              <LayoutGrid size={20} color="#19613e" />
            </div>
            <div className="live-kpi-card">
              <div>
                <span>{c.floor.activeRevenue}</span>
                <strong style={{ color: '#19613e' }}>
                  {formatLiveMoney(openTabsTotal, state.venue.currency, locale)}
                </strong>
              </div>
              <Receipt size={20} color="#19613e" />
            </div>
            <div
              className="live-kpi-card"
              style={pendingOrders.length > 0 ? { borderColor: '#fecaca', background: '#fef2f2', cursor: 'pointer' } : undefined}
              onClick={() => pendingOrders.length > 0 && setTab('orders')}
            >
              <div>
                <span>{c.orderStatus.pending}</span>
                <strong style={{ color: pendingOrders.length > 0 ? '#dc2626' : undefined }}>
                  {pendingOrders.length}
                </strong>
              </div>
              <ChefHat size={20} color={pendingOrders.length > 0 ? '#dc2626' : '#647084'} />
            </div>
            <div className="live-kpi-card">
              <div>
                <span>{c.floor.callsWaiting}</span>
                <strong style={{ color: totalAlerts > 0 ? '#d97706' : undefined }}>{totalAlerts}</strong>
              </div>
              <BellRing size={20} color={totalAlerts > 0 ? '#d97706' : '#647084'} />
            </div>
          </div>

          {/* Instant Actionable Alert Banners on Floor View */}
          {tab === 'floor' && (pendingOrders.length > 0 || activeWaiterCalls.length > 0 || billCalls.length > 0) && (
            <div className="live-urgent-strip">
              {pendingOrders.slice(0, 2).map(order => (
                <div key={order.id} className="live-urgent-card">
                  <div>
                    <strong>
                      #{order.order_number} · {c.floor.table} {order.table_number}
                    </strong>{' '}
                    — {order.items.map(i => `${i.quantity}× ${i.dish_name}`).join(', ')} (
                    {formatLiveMoney(order.subtotal, state.venue.currency, locale)})
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <button
                      type="button"
                      className="live-btn live-btn-sm live-btn-green"
                      onClick={() => handleUpdateOrderStatus(order.id, 'accepted')}
                    >
                      <Check size={13} /> {c.floor.acceptOrder}
                    </button>
                    <button
                      type="button"
                      className="live-btn live-btn-sm"
                      onClick={() => setTab('orders')}
                    >
                      {c.kdsShort}
                    </button>
                  </div>
                </div>
              ))}

              {activeWaiterCalls.map(sess => {
                const tbl = tableById.get(sess.table_id);
                return (
                  <div key={sess.id} className="live-urgent-card is-waiter">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <BellRing size={16} />
                      <span>
                        <strong>
                          {c.floor.table} {tbl?.table_number}
                        </strong>{' '}
                        — {c.floor.waiterCalledBanner}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="live-btn live-btn-sm live-btn-amber"
                      onClick={() => handleAckWaiter(sess.id)}
                    >
                      {c.floor.waiterAckBtn}
                    </button>
                  </div>
                );
              })}

              {billCalls.map(sess => {
                const tbl = tableById.get(sess.table_id);
                return (
                  <div key={sess.id} className="live-urgent-card is-bill">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Receipt size={16} />
                      <span>
                        <strong>
                          {c.floor.table} {tbl?.table_number}
                        </strong>{' '}
                        — {c.floor.billBanner}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="live-btn live-btn-sm live-btn-primary"
                      onClick={() => setSelectedTableId(sess.table_id)}
                    >
                      {c.floor.table} {tbl?.table_number}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Active Tab View */}
          {tab === 'floor' && (
            <FloorPlanCanvas
              locale={locale}
              mode={mode}
              siteUrl={state.siteUrl}
              venue={state.venue}
              tables={state.tables}
              sessions={state.sessions}
              orders={state.orders}
              menu={state.menu}
              selectedTableId={selectedTableId}
              onSelectTable={setSelectedTableId}
              onSaveLayout={handleSaveLayout}
              onCreateTable={handleCreateTable}
              onUpdateTable={handleUpdateTable}
              onDeleteTable={handleDeleteTable}
              onOpenSession={handleOpenSession}
              onAckWaiter={handleAckWaiter}
              onDismissWaiter={handleDismissWaiter}
              onMarkPaid={handleMarkPaid}
              onCloseTable={handleCloseTable}
              onAddManualOrder={(tableId, items, guestName) =>
                handleAddOrderInternal(tableId, items, guestName, '', true)
              }
              onSimulateTable={
                mode === 'demo'
                  ? tableId => {
                      setSimTableId(tableId);
                      setShowPhoneSim(true);
                    }
                  : undefined
              }
            />
          )}

          {tab === 'orders' && (
            <OrdersKdsView
              locale={locale}
              currency={state.venue.currency}
              orders={state.orders}
              onUpdateOrderStatus={handleUpdateOrderStatus}
            />
          )}

          {tab === 'menu' && (
            <LiveMenuManager
              locale={locale}
              mode={mode}
              currency={state.venue.currency}
              menu={state.menu}
              onToggleItem={handleToggleMenuItem}
              onSaveDish={handleSaveDish}
            />
          )}

          {tab === 'qrNfc' && (
            <QrNfcSetupView
              locale={locale}
              mode={mode}
              siteUrl={state.siteUrl}
              venue={state.venue}
              tables={state.tables}
              kitRequests={state.kitRequests}
              onSubmitKitRequest={handleSubmitKitRequest}
              onSimulateTable={
                mode === 'demo'
                  ? tableId => {
                      setSimTableId(tableId);
                      setShowPhoneSim(true);
                    }
                  : undefined
              }
            />
          )}

          {tab === 'settings' && (
            <VenueSettingsView
              locale={locale}
              mode={mode}
              siteUrl={state.siteUrl}
              venue={state.venue}
              onSaveVenue={handleSaveVenue}
            />
          )}
        </main>

        {/* Interactive Guest Phone Simulator (Demo Mode) */}
        {mode === 'demo' && showPhoneSim && simPayload && (
          <aside className="live-phone-sim-aside" aria-label="Guest phone simulator">
            <div
              style={{
                background: '#ffffff',
                border: '1.5px solid #b8d8bd',
                borderRadius: 14,
                padding: '12px 13px',
                display: 'flex',
                flexDirection: 'column',
                gap: 9,
                boxShadow: '0 4px 14px rgba(25, 97, 62, 0.08)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <span
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 8,
                      background: '#e9f6ec',
                      color: '#19613e',
                      display: 'grid',
                      placeItems: 'center',
                      flexShrink: 0,
                      marginTop: 1,
                    }}
                  >
                    <Smartphone size={14} />
                  </span>
                  <div>
                    <strong style={{ display: 'block', fontSize: 12.5, fontWeight: 800, color: '#1b2230', lineHeight: 1.25 }}>
                      {c.guest.simTitle}
                    </strong>
                    <span style={{ display: 'block', marginTop: 2, fontSize: 11, color: '#475569', lineHeight: 1.35 }}>
                      {c.guest.simBanner}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPhoneSim(false)}
                  aria-label={c.hidePhoneSim}
                  style={{ background: 'none', border: 0, cursor: 'pointer', color: '#647084', padding: 2 }}
                >
                  <X size={15} />
                </button>
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <select
                  className="live-select"
                  style={{ padding: '5px 8px', fontSize: 11.5, fontWeight: 700, flex: 1 }}
                  value={simPayload.table.id}
                  onChange={e => {
                    setSimTableId(e.target.value);
                    setSelectedTableId(e.target.value);
                  }}
                >
                  {state.tables.map(t => (
                    <option key={t.id} value={t.id}>
                      {c.floor.table} {t.table_number} ({t.floor_name})
                    </option>
                  ))}
                </select>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className={`live-btn live-btn-sm ${simPhoneIdentity === 'phone1' ? 'live-btn-primary' : ''}`}
                    style={{ fontSize: 10.5, padding: '5px 8px' }}
                    onClick={() => setSimPhoneIdentity('phone1')}
                  >
                    {c.guest.phoneSwitch1}
                  </button>
                  <button
                    type="button"
                    className={`live-btn live-btn-sm ${simPhoneIdentity === 'phone2' ? 'live-btn-primary' : ''}`}
                    style={{ fontSize: 10.5, padding: '5px 8px' }}
                    onClick={() => setSimPhoneIdentity('phone2')}
                  >
                    {c.guest.phoneSwitch2}
                  </button>
                </div>
              </div>
            </div>

            <div className="live-phone-frame">
              <div className="live-phone-screen">
                <GuestTableExperience
                  key={`${simPayload.table.id}-${simPhoneIdentity}`}
                  payload={simPayload}
                  locale={locale}
                  inSimulator
                  defaultGuestName={simPhoneIdentity === 'phone1' ? 'Ana' : 'Marco'}
                  onPlaceOrder={input =>
                    handleAddOrderInternal(
                      simPayload.table.id,
                      input.items,
                      input.guest_name,
                      input.customer_notes,
                      false,
                    )
                  }
                  onCallWaiter={() => handleSimCallWaiter(simPayload.table.id)}
                  onRequestBill={() => handleSimRequestBill(simPayload.table.id)}
                />
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
