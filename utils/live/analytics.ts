import type { Locale } from '@/i18n/routing';
import type { CategoryKind } from '@/utils/panel/categories';
import { categoryKind } from '@/utils/panel/categories';
import type { Product, Report } from '@/utils/panel/types';
import type {
  DishPrepStat,
  LiveAnalyticsPayload,
  LiveOpsInsights,
  OrderSource,
  OrderStatus,
  PaymentMethod,
  SessionStatus,
  TablePerformanceStat,
} from './types';
import { roundMoney } from './validate';

export type AnalyticsSessionRow = {
  id: string;
  table_id: string;
  table_number: string;
  floor_name: string;
  guest_count: number;
  status: SessionStatus;
  payment_method: PaymentMethod;
  waiter_call_count: number;
  waiter_ack_count: number;
  total_waiter_response_sec: number;
  opened_at: string;
  closed_at: string | null;
};

export type AnalyticsOrderRow = {
  id: string;
  table_id: string;
  session_id: string;
  round_number: number;
  order_source: OrderSource;
  handled_by_name: string;
  status: OrderStatus;
  subtotal: number;
  created_at: string;
  accepted_at: string | null;
  preparing_started_at: string | null;
  ready_at: string | null;
  served_at: string | null;
};

export type AnalyticsOrderItemRow = {
  id: string;
  order_id: string;
  session_id: string | null;
  dish_name: string;
  category: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  vat_rate: number | null;
  net_total: number | null;
  vat_amount: number | null;
  prep_target_minutes: number | null;
  created_at: string;
};

export type AnalyticsEventRow = {
  event_type: string;
  session_id: string | null;
  created_at: string;
};

const WEEKDAYS: Record<Locale, string[]> = {
  en: ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  pl: ['', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota', 'Niedziela'],
  ru: ['', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'],
};

const SOURCE_LABELS: Record<Locale, Record<OrderSource, string>> = {
  en: { guest_qr_nfc: 'QR / NFC Table Order', staff_manual: 'Staff Manual Order' },
  pl: { guest_qr_nfc: 'Zamówienie QR / NFC', staff_manual: 'Zamówienie obsługi' },
  ru: { guest_qr_nfc: 'Заказ по QR / NFC', staff_manual: 'Заказ персонала' },
};

const PAYMENT_LABELS: Record<Locale, Record<PaymentMethod, string>> = {
  en: { card: 'Card', cash: 'Cash', counter: 'Counter / Open Tab' },
  pl: { card: 'Karta', cash: 'Gotówka', counter: 'Przy kasie / Otwarty' },
  ru: { card: 'Карта', cash: 'Наличные', counter: 'На кассе / Открытый' },
};

export function periodBounds(period: string, now = new Date()) {
  const [yearStr, monthStr] = period.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr); // 1..12
  const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
  const end = new Date(Date.UTC(year, month, 1, 0, 0, 0, 0));
  const currentPeriod = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
  return {
    startIso: start.toISOString(),
    endIso: end.toISOString(),
    isPastMonth: period < currentPeriod,
  };
}

export function classifyLiveCategory(value: string): CategoryKind {
  const base = categoryKind(value);
  if (base !== 'other') return base;
  const s = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/ł/g, 'l')
    .trim();
  if (/pizza|pizze|пицц|pasta|makaron|burger|grill|steak|mains?|dania|основн|горяч/.test(s)) return 'main';
  if (/starter|przystaw|закуск|salat|salad|soup|zup|суп|focaccia/.test(s)) return 'starter';
  if (/drink|napoj|напит|lemonad|coffee|kaw|кофе|tea|herbat|чай|juice|sok|сок|water|wod|вод/.test(s)) return 'drink';
  if (/alcohol|alkohol|алкогол|wine|win|вин|beer|piw|пив|spritz|cocktail|koktajl|коктейл|shot/.test(s))
    return 'alcohol';
  if (/dessert|deser|десерт|sweet|cake|ciast|tiramisu/.test(s)) return 'food';
  return 'food';
}

function diffMinutes(startIso: string | null | undefined, endIso: string | null | undefined, maxMinutes = 240): number | null {
  if (!startIso || !endIso) return null;
  const a = Date.parse(startIso);
  const b = Date.parse(endIso);
  if (!Number.isFinite(a) || !Number.isFinite(b) || b < a) return null;
  const mins = (b - a) / 60_000;
  if (mins > maxMinutes) return null;
  return mins;
}

function avgOrNull(values: number[]): number | null {
  if (!values.length) return null;
  const sum = values.reduce((acc, v) => acc + v, 0);
  return Math.round((sum / values.length) * 10) / 10;
}

function emptyInsights(): LiveOpsInsights {
  return {
    totalSessions: 0,
    openSessionsCount: 0,
    totalOrders: 0,
    declinedOrders: 0,
    declineRate: null,
    avgConfirmMinutes: null,
    avgQueueMinutes: null,
    avgPrepMinutes: null,
    avgRunnerMinutes: null,
    avgTotalWaitMinutes: null,
    avgDwellMinutes: null,
    multiRoundRate: null,
    extraRoundRevenue: 0,
    avgRoundsPerSession: null,
    waiterCallsTotal: 0,
    avgWaiterResponseSec: null,
    hubScans: 0,
    menuViews: 0,
    wifiCopies: 0,
    reviewClicks: 0,
    scanToOrderRate: null,
    slowestDishes: [],
    tablePerformance: [],
  };
}

export function buildLiveMonthlyAnalytics(input: {
  period: string;
  currency: string;
  venueName: string;
  locale?: Locale;
  sessions: AnalyticsSessionRow[];
  orders: AnalyticsOrderRow[];
  items: AnalyticsOrderItemRow[];
  events: AnalyticsEventRow[];
  cached?: boolean;
  computedAt?: string;
}): LiveAnalyticsPayload {
  const locale: Locale = input.locale || 'en';
  const computedAt = input.computedAt || new Date().toISOString();
  const weekdays = WEEKDAYS[locale] || WEEKDAYS.en;
  const sourceLabels = SOURCE_LABELS[locale] || SOURCE_LABELS.en;
  const paymentLabels = PAYMENT_LABELS[locale] || PAYMENT_LABELS.en;

  const sessionMap = new Map(input.sessions.map(s => [s.id, s]));
  const itemsByOrder = new Map<string, AnalyticsOrderItemRow[]>();
  for (const item of input.items) {
    const list = itemsByOrder.get(item.order_id) || [];
    list.push(item);
    itemsByOrder.set(item.order_id, list);
  }

  const allOrders = input.orders;
  const validOrders = allOrders.filter(o => o.status !== 'declined');
  const declinedOrders = allOrders.length - validOrders.length;

  // Event counters
  let hubScans = 0;
  let menuViews = 0;
  let wifiCopies = 0;
  let reviewClicks = 0;
  for (const ev of input.events) {
    if (ev.event_type === 'hub_open') hubScans += 1;
    else if (ev.event_type === 'menu_view') menuViews += 1;
    else if (ev.event_type === 'wifi_copy') wifiCopies += 1;
    else if (ev.event_type === 'review_click') reviewClicks += 1;
  }

  if (validOrders.length === 0 && input.sessions.length === 0) {
    return {
      period: input.period,
      currency: input.currency,
      venueName: input.venueName,
      cached: Boolean(input.cached),
      computedAt,
      hasData: false,
      report: null,
      insights: {
        ...emptyInsights(),
        declinedOrders,
        declineRate: allOrders.length > 0 ? Math.round((declinedOrders / allOrders.length) * 1000) / 10 : null,
        hubScans,
        menuViews,
        wifiCopies,
        reviewClicks,
      },
    };
  }

  // Aggregators for standard POS-compatible Report
  type Group = { revenue: number; orders: Set<string>; tips: number };
  const addGroup = (map: Map<string, Group>, key: string, amount: number, sessionId: string) => {
    let g = map.get(key);
    if (!g) {
      g = { revenue: 0, orders: new Set(), tips: 0 };
      map.set(key, g);
    }
    g.revenue = roundMoney(g.revenue + amount);
    g.orders.add(sessionId);
  };

  const products = new Map<string, Product>();
  const categoryGroups: Record<string, CategoryKind> = {};
  const taxes = new Map<number | null, { gross: number; net: number; tax: number }>();
  const daily = new Map<string, Group>();
  const weekdayMap = new Map<string, Group>();
  const hourly = new Map<string, Group>();
  const sources = new Map<string, Group>();
  const payments = new Map<string, Group>();
  const employees = new Map<string, Group>();

  type BasketAcc = {
    items: number;
    categories: Set<CategoryKind>;
    rawCats: Set<string>;
    rounds: Set<number>;
    revenue: number;
  };
  const baskets = new Map<string, BasketAcc>();

  let grossTotal = 0;
  let netTotal = 0;
  let netComplete = true;
  let qtyTotal = 0;
  let extraRoundRevenue = 0;

  // Kitchen timing accumulators
  const confirmTimes: number[] = [];
  const queueTimes: number[] = [];
  const prepTimes: number[] = [];
  const runnerTimes: number[] = [];
  const totalWaitTimes: number[] = [];
  const dishPrepMap = new Map<string, { dishName: string; category: string; preps: number[]; target: number | null }>();

  // Table performance accumulators
  const tablePerfMap = new Map<
    string,
    { tableNumber: string; floorName: string; sessions: Set<string>; orders: number; revenue: number; dwells: number[] }
  >();

  for (const order of validOrders) {
    const sess = sessionMap.get(order.session_id);
    const orderItems = itemsByOrder.get(order.id) || [];
    const createdDate = new Date(order.created_at);
    const hasValidDate = Number.isFinite(createdDate.getTime());
    const dateKey = hasValidDate ? order.created_at.slice(0, 10) : '';
    const hourKey = hasValidDate ? `${String(createdDate.getUTCHours()).padStart(2, '0')}:00` : '';
    const dowNum = hasValidDate ? (createdDate.getUTCDay() === 0 ? 7 : createdDate.getUTCDay()) : 0;

    // Order lifecycle timing metrics
    const confirmMin = diffMinutes(order.created_at, order.accepted_at, 60);
    const queueMin = diffMinutes(order.accepted_at, order.preparing_started_at, 90);
    const prepMin = diffMinutes(order.preparing_started_at, order.ready_at, 120);
    const runnerMin = diffMinutes(order.ready_at, order.served_at, 60);
    const totalWaitMin = diffMinutes(order.created_at, order.served_at, 180);

    if (confirmMin !== null) confirmTimes.push(confirmMin);
    if (queueMin !== null) queueTimes.push(queueMin);
    if (prepMin !== null) prepTimes.push(prepMin);
    if (runnerMin !== null) runnerTimes.push(runnerMin);
    if (totalWaitMin !== null) totalWaitTimes.push(totalWaitMin);

    let basket = baskets.get(order.session_id);
    if (!basket) {
      basket = { items: 0, categories: new Set(), rawCats: new Set(), rounds: new Set(), revenue: 0 };
      baskets.set(order.session_id, basket);
    }
    basket.rounds.add(order.round_number);

    let orderGrossComputed = 0;

    for (const item of orderItems) {
      const qty = Math.max(1, Number(item.quantity || 1));
      const lineGross = roundMoney(Number(item.line_total || item.unit_price * qty || 0));
      const cat = item.category || 'Other';
      const kind = classifyLiveCategory(cat);
      categoryGroups[cat] = kind;

      const vatRate = item.vat_rate === null || item.vat_rate === undefined ? null : Number(item.vat_rate);
      let lineNet: number | null =
        item.net_total === null || item.net_total === undefined ? null : roundMoney(Number(item.net_total));
      let lineVat: number | null =
        item.vat_amount === null || item.vat_amount === undefined ? null : roundMoney(Number(item.vat_amount));

      if (lineNet === null && vatRate !== null) {
        lineNet = roundMoney(lineGross / (1 + vatRate / 100));
        lineVat = roundMoney(lineGross - lineNet);
      }

      if (lineNet === null || lineVat === null) {
        netComplete = false;
      } else {
        netTotal = roundMoney(netTotal + lineNet);
        const taxBucket = taxes.get(vatRate) || { gross: 0, net: 0, tax: 0 };
        taxBucket.gross = roundMoney(taxBucket.gross + lineGross);
        taxBucket.net = roundMoney(taxBucket.net + lineNet);
        taxBucket.tax = roundMoney(taxBucket.tax + lineVat);
        taxes.set(vatRate, taxBucket);
      }

      const productKey = JSON.stringify([item.dish_name, cat, vatRate]);
      let prod = products.get(productKey);
      if (!prod) {
        prod = {
          id: products.size + 1,
          kategoria: cat,
          nazwa: item.dish_name,
          vat: vatRate,
          iloscSprzedana: 0,
          cenaBrutto: 0,
          wartoscNetto: lineNet === null ? null : 0,
          kwotaVAT: lineVat === null ? null : 0,
          wartoscBrutto: 0,
        };
        products.set(productKey, prod);
      }
      prod.iloscSprzedana += qty;
      prod.wartoscBrutto = roundMoney(prod.wartoscBrutto + lineGross);
      prod.wartoscNetto =
        prod.wartoscNetto === null || lineNet === null ? null : roundMoney(prod.wartoscNetto + lineNet);
      prod.kwotaVAT =
        prod.kwotaVAT === null || lineVat === null ? null : roundMoney(prod.kwotaVAT + lineVat);

      qtyTotal += qty;
      orderGrossComputed = roundMoney(orderGrossComputed + lineGross);
      basket.items += qty;
      basket.categories.add(kind);
      basket.rawCats.add(cat);

      if (prepMin !== null) {
        const dpKey = `${item.dish_name}::${cat}`;
        let dp = dishPrepMap.get(dpKey);
        if (!dp) {
          dp = {
            dishName: item.dish_name,
            category: cat,
            preps: [],
            target: item.prep_target_minutes ?? null,
          };
          dishPrepMap.set(dpKey, dp);
        }
        dp.preps.push(prepMin);
      }
    }

    const effectiveOrderGross = orderItems.length > 0 ? orderGrossComputed : roundMoney(Number(order.subtotal || 0));
    grossTotal = roundMoney(grossTotal + effectiveOrderGross);
    basket.revenue = roundMoney(basket.revenue + effectiveOrderGross);

    if (order.round_number >= 2) {
      extraRoundRevenue = roundMoney(extraRoundRevenue + effectiveOrderGross);
    }

    if (dateKey) {
      addGroup(daily, dateKey, effectiveOrderGross, order.session_id);
      if (dowNum > 0) addGroup(weekdayMap, String(dowNum), effectiveOrderGross, order.session_id);
    }
    if (hourKey) {
      addGroup(hourly, hourKey, effectiveOrderGross, order.session_id);
    }

    const srcLabel = sourceLabels[order.order_source || 'guest_qr_nfc'] || sourceLabels.guest_qr_nfc;
    addGroup(sources, srcLabel, effectiveOrderGross, order.session_id);

    const payMethod: PaymentMethod = sess?.payment_method || 'counter';
    addGroup(payments, paymentLabels[payMethod] || paymentLabels.counter, effectiveOrderGross, order.session_id);

    if (order.handled_by_name) {
      addGroup(employees, order.handled_by_name, effectiveOrderGross, order.session_id);
    }

    const tblNum = sess?.table_number || '—';
    const floorName = sess?.floor_name || 'Main Floor';
    const tblKey = `${floorName}::${tblNum}`;
    let tp = tablePerfMap.get(tblKey);
    if (!tp) {
      tp = { tableNumber: tblNum, floorName, sessions: new Set(), orders: 0, revenue: 0, dwells: [] };
      tablePerfMap.set(tblKey, tp);
    }
    tp.sessions.add(order.session_id);
    tp.orders += 1;
    tp.revenue = roundMoney(tp.revenue + effectiveOrderGross);
  }

  // Session dwell times & waiter responsiveness
  const dwellTimes: number[] = [];
  let openSessionsCount = 0;
  let waiterCallsTotal = 0;
  let waiterAckTotal = 0;
  let waiterRespTotalSec = 0;

  for (const sess of input.sessions) {
    if (sess.status !== 'closed') openSessionsCount += 1;
    waiterCallsTotal += Number(sess.waiter_call_count || 0);
    waiterAckTotal += Number(sess.waiter_ack_count || 0);
    waiterRespTotalSec += Number(sess.total_waiter_response_sec || 0);

    const dwellMin = diffMinutes(sess.opened_at, sess.closed_at, 480);
    if (dwellMin !== null) {
      dwellTimes.push(dwellMin);
      const tblKey = `${sess.floor_name || 'Main Floor'}::${sess.table_number || '—'}`;
      const tp = tablePerfMap.get(tblKey);
      if (tp) tp.dwells.push(dwellMin);
    }
  }

  const basketList = [...baskets.values()];
  const totalTabs = basketList.length;
  const pct = (n: number, d: number) => (d > 0 ? Math.round((n / d) * 1000) / 10 : null);
  const mainsTabs = basketList.filter(b => b.categories.has('main'));
  const sushiTabs = basketList.filter(b => [...b.rawCats].some(c => /sushi/i.test(c)));
  const multiRoundSessions = basketList.filter(b => b.rounds.size >= 2).length;
  const totalRounds = basketList.reduce((acc, b) => acc + b.rounds.size, 0);

  const vals = (map: Map<string, Group>) =>
    [...map].map(([key, g]) => ({ key, revenue: roundMoney(g.revenue), orders: g.orders.size }));

  const posData: Product[] = [...products.values()].map(p => ({
    ...p,
    cenaBrutto: p.iloscSprzedana > 0 ? roundMoney(p.wartoscBrutto / p.iloscSprzedana) : 0,
  }));

  const report: Report = {
    version: 1,
    period: input.period,
    granularity: 'items',
    currency: input.currency,
    categoryGroups,
    taxBreakdown: [...taxes].map(([rate, g]) => ({
      rate,
      gross: roundMoney(g.gross),
      net: roundMoney(g.net),
      tax: roundMoney(g.tax),
    })),
    posData,
    dailyTrend: vals(daily)
      .sort((a, b) => a.key.localeCompare(b.key))
      .map(g => ({ date: g.key, revenue: g.revenue, orders: g.orders })),
    sourceStats: vals(sources).map(g => ({
      source: g.key,
      revenue: g.revenue,
      orders: g.orders,
      aov: g.orders > 0 ? roundMoney(g.revenue / g.orders) : null,
    })),
    hourlyTrend: vals(hourly)
      .sort((a, b) => a.key.localeCompare(b.key))
      .map(g => ({ hour: g.key, revenue: g.revenue, orders: g.orders })),
    dayOfWeekTrend: vals(weekdayMap)
      .sort((a, b) => Number(a.key) - Number(b.key))
      .map(g => ({ day: weekdays[Number(g.key)] || g.key, revenue: g.revenue, orders: g.orders })),
    employeeStats: vals(employees).map(g => ({
      employee: g.key,
      revenue: g.revenue,
      orders: g.orders,
      tips: null,
      tipRate: null,
    })),
    paymentStats: vals(payments).map(g => ({ payment: g.key, revenue: g.revenue, orders: g.orders })),
    basketStats: {
      avgItemsPerReceipt: totalTabs > 0 ? Math.round((qtyTotal / totalTabs) * 100) / 100 : null,
      soloPercentage: pct(basketList.filter(b => b.items === 1).length, totalTabs),
      groupPercentage: pct(basketList.filter(b => b.items >= 3).length, totalTabs),
      attachmentRate: pct(
        mainsTabs.filter(b => b.categories.has('starter') || b.categories.has('drink') || b.categories.has('alcohol'))
          .length,
        mainsTabs.length,
      ),
      sushiAlcoholRate: sushiTabs.length > 0 ? pct(sushiTabs.filter(b => b.categories.has('alcohol')).length, sushiTabs.length) : null,
    },
    totals: {
      gross: roundMoney(grossTotal),
      net: netComplete && validOrders.length > 0 ? roundMoney(netTotal) : null,
      vat: netComplete && validOrders.length > 0 ? roundMoney(grossTotal - netTotal) : null,
      quantity: qtyTotal,
      receipts: totalTabs,
    },
    audit: {
      lineRows: input.items.length,
      lookupRows: input.sessions.length,
      includedRows: input.items.length,
      outsideMonthRows: 0,
      unusedLookupRows: 0,
      warnings: [],
    },
  };

  const slowestDishes: DishPrepStat[] = [...dishPrepMap.values()]
    .map(dp => ({
      dishName: dp.dishName,
      category: dp.category,
      ordersCount: dp.preps.length,
      avgPrepMinutes: avgOrNull(dp.preps) || 0,
      targetMinutes: dp.target,
    }))
    .sort((a, b) => b.avgPrepMinutes - a.avgPrepMinutes)
    .slice(0, 6);

  const tablePerformance: TablePerformanceStat[] = [...tablePerfMap.values()]
    .map(tp => ({
      tableNumber: tp.tableNumber,
      floorName: tp.floorName,
      sessions: tp.sessions.size,
      orders: tp.orders,
      revenue: roundMoney(tp.revenue),
      avgDwellMinutes: avgOrNull(tp.dwells),
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 12);

  const insights: LiveOpsInsights = {
    totalSessions: Math.max(input.sessions.length, totalTabs),
    openSessionsCount,
    totalOrders: allOrders.length,
    declinedOrders,
    declineRate: pct(declinedOrders, allOrders.length),
    avgConfirmMinutes: avgOrNull(confirmTimes),
    avgQueueMinutes: avgOrNull(queueTimes),
    avgPrepMinutes: avgOrNull(prepTimes),
    avgRunnerMinutes: avgOrNull(runnerTimes),
    avgTotalWaitMinutes: avgOrNull(totalWaitTimes),
    avgDwellMinutes: avgOrNull(dwellTimes),
    multiRoundRate: pct(multiRoundSessions, totalTabs),
    extraRoundRevenue: roundMoney(extraRoundRevenue),
    avgRoundsPerSession: totalTabs > 0 ? Math.round((totalRounds / totalTabs) * 100) / 100 : null,
    waiterCallsTotal,
    avgWaiterResponseSec: waiterAckTotal > 0 ? Math.round(waiterRespTotalSec / waiterAckTotal) : null,
    hubScans,
    menuViews,
    wifiCopies,
    reviewClicks,
    scanToOrderRate: hubScans > 0 ? Math.min(100, Math.round((totalTabs / hubScans) * 1000) / 10) : null,
    slowestDishes,
    tablePerformance,
  };

  return {
    period: input.period,
    currency: input.currency,
    venueName: input.venueName,
    cached: Boolean(input.cached),
    computedAt,
    hasData: validOrders.length > 0,
    report: validOrders.length > 0 ? report : null,
    insights,
  };
}
