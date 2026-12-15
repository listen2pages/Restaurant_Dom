'use client';

import {
  ArrowUpRight,
  BellRing,
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  Radio,
  RefreshCw,
  Repeat,
  Smartphone,
  Star,
  Timer,
  Utensils,
  Wifi,
} from 'lucide-react';
import { useLocale } from '@/i18n/navigation';
import { localizedPath } from '@/i18n/routing';
import { useRegionalSettings } from '@/i18n/useRegionalSettings';
import { formatMoney } from '@/utils/global-settings';
import type { LiveAnalyticsPayload } from '@/utils/live/types';

const copy = {
  en: {
    cloudBadge: 'LIVE CLOUD DATA · AUTO-SYNCED',
    demoBadge: 'LIVE ANALYTICS DEMO · 30 DAYS SIMULATED',
    openTabsNote: (n: number) => `Includes ${n} currently open tab${n === 1 ? '' : 's'}`,
    refresh: 'Refresh',
    cachedNote: 'Cached closed month',
    sectionTitle: 'Kitchen Speed & Guest Behavior (Live Exclusive)',
    kpiPrep: 'Avg Kitchen Prep',
    kpiPrepSub: 'Start preparing → Ready',
    kpiConfirm: 'Staff Confirm Speed',
    kpiConfirmSub: 'Order sent → Accepted',
    kpiTotalWait: 'Total Guest Wait',
    kpiTotalWaitSub: (runner: string) => `Order sent → Served · Runner: ${runner}`,
    kpiWaiter: 'Waiter Call Response',
    kpiWaiterSub: (calls: number) => `${calls} waiter call${calls === 1 ? '' : 's'} this month`,
    kpiUpsell: 'Multi-Round Self-Orders',
    kpiUpsellSub: (rev: string) => `Extra Round 2+ revenue: ${rev}`,
    minUnit: 'min',
    secUnit: 'sec',
    noData: '—',
    behaviorTitle: 'Guest Engagement & Ordering Behavior',
    scans: 'NFC / QR Table Scans',
    menuViews: 'Menu Views',
    conversion: 'Scan-to-Order Conversion',
    avgDwell: 'Avg Table Dwell Time',
    avgRounds: 'Avg Rounds per Table Tab',
    wifiCopies: 'Guest Wi-Fi Copies',
    reviewClicks: 'Leave-a-Review Clicks',
    declineRate: 'Order Decline Rate',
    bottlenecksTitle: 'Kitchen Prep Time by Dish (Slowest First)',
    bottlenecksEmpty: 'Mark orders Preparing → Ready in Live KDS to track per-dish kitchen prep speed.',
    dishCol: 'Dish',
    ordersCol: 'Orders',
    actualCol: 'Avg Prep',
    targetCol: 'Target',
    tablesTitle: 'Table & Floor Performance',
    tableCol: 'Table',
    floorCol: 'Floor',
    tabsCol: 'Tabs',
    dwellCol: 'Avg Dwell',
    revCol: 'Revenue',
    fullPosHeading: 'Full Sales & Revenue Breakdown (POS-Equivalent Analysis)',
    emptyTitle: 'No Live orders recorded for this month yet',
    emptyDesc:
      'Once guests scan your table QR codes or tap your NFC chips and place orders in Live, all sales, kitchen prep times, waiter speeds, and customer behavior analytics will appear here automatically — no CSV upload needed.',
    emptyCta: 'Open Live Workspace',
    loadingText: 'Loading Live cloud analytics…',
  },
  pl: {
    cloudBadge: 'DANE LIVE W CHMURZE · AUTO-SYNCHRONIZACJA',
    demoBadge: 'DEMO ANALITYKI LIVE · 30 DNI SYMULACJI',
    openTabsNote: (n: number) => `Uwzględnia ${n} otwart${n === 1 ? 'y rachunek' : 'e rachunki'}`,
    refresh: 'Odśwież',
    cachedNote: 'Zamknięty miesiąc (pamięć podręczna)',
    sectionTitle: 'Tempo kuchni i zachowania gości (tylko w Live)',
    kpiPrep: 'Śr. czas przygotowania',
    kpiPrepSub: 'Start gotowania → Gotowe',
    kpiConfirm: 'Szybkość akceptacji',
    kpiConfirmSub: 'Wysłanie → Akceptacja obsługi',
    kpiTotalWait: 'Łączny czas oczekiwania',
    kpiTotalWaitSub: (runner: string) => `Zamówienie → Wydanie · Serwis: ${runner}`,
    kpiWaiter: 'Reakcja na wezwanie',
    kpiWaiterSub: (calls: number) => `${calls} wezwań kelnera w miesiącu`,
    kpiUpsell: 'Domówienia (Runda 2+)',
    kpiUpsellSub: (rev: string) => `Dodatkowy przychód z rund 2+: ${rev}`,
    minUnit: 'min',
    secUnit: 'sek',
    noData: '—',
    behaviorTitle: 'Zaangażowanie i zachowania gości',
    scans: 'Skany QR / dotknięcia NFC',
    menuViews: 'Otwarcia menu',
    conversion: 'Konwersja skan → zamówienie',
    avgDwell: 'Śr. czas pobytu przy stoliku',
    avgRounds: 'Śr. liczba rund na rachunek',
    wifiCopies: 'Skopiowania hasła Wi-Fi',
    reviewClicks: 'Kliknięcia „Zostaw opinię”',
    declineRate: 'Odsetek odrzuconych zamówień',
    bottlenecksTitle: 'Czas przygotowania według dania (najwolniejsze)',
    bottlenecksEmpty: 'Zmieniaj statusy W kuchni → Gotowe na ekranie KDS, aby mierzyć czas przygotowania dań.',
    dishCol: 'Danie',
    ordersCol: 'Zamówienia',
    actualCol: 'Śr. czas',
    targetCol: 'Cel',
    tablesTitle: 'Wyniki stolików i stref sali',
    tableCol: 'Stolik',
    floorCol: 'Sala',
    tabsCol: 'Rachunki',
    dwellCol: 'Śr. pobyt',
    revCol: 'Przychód',
    fullPosHeading: 'Pełna analiza sprzedaży i przychodów (odpowiednik analizy POS)',
    emptyTitle: 'Brak zamówień Live w tym miesiącu',
    emptyDesc:
      'Gdy goście zeskanują kody QR lub przyłożą telefon do chipu NFC przy stoliku, wszystkie transakcje, czasy kuchni i zachowania gości pojawią się tutaj automatycznie — bez wgrywania plików CSV.',
    emptyCta: 'Otwórz panel Live',
    loadingText: 'Ładowanie analityki Live z chmury…',
  },
  ru: {
    cloudBadge: 'ДАННЫЕ LIVE В ОБЛАКЕ · АВТОСИНХРОНИЗАЦИЯ',
    demoBadge: 'ДЕМО АНАЛИТИКИ LIVE · 30 ДНЕЙ СИМУЛЯЦИИ',
    openTabsNote: (n: number) => `Включает ${n} открыт${n === 1 ? 'ый стол' : 'ых столов'}`,
    refresh: 'Обновить',
    cachedNote: 'Закрытый месяц (кэш)',
    sectionTitle: 'Скорость кухни и поведение гостей (только в Live)',
    kpiPrep: 'Ср. время готовки',
    kpiPrepSub: 'Старт готовки → Готово',
    kpiConfirm: 'Скорость принятия',
    kpiConfirmSub: 'Заказ отправлен → Принят',
    kpiTotalWait: 'Общее ожидание гостя',
    kpiTotalWaitSub: (runner: string) => `От заказа до подачи · Подача: ${runner}`,
    kpiWaiter: 'Отклик официанта',
    kpiWaiterSub: (calls: number) => `${calls} вызовов официанта за месяц`,
    kpiUpsell: 'Дозаказы (Раунд 2+)',
    kpiUpsellSub: (rev: string) => `Доп. выручка с раундов 2+: ${rev}`,
    minUnit: 'мин',
    secUnit: 'сек',
    noData: '—',
    behaviorTitle: 'Вовлечённость и поведение гостей',
    scans: 'Сканы QR / касания NFC',
    menuViews: 'Просмотры меню',
    conversion: 'Конверсия скан → заказ',
    avgDwell: 'Ср. время за столиком',
    avgRounds: 'Ср. раундов на счёт',
    wifiCopies: 'Копирований Wi-Fi',
    reviewClicks: 'Переходов к отзывам',
    declineRate: 'Доля отклонённых заказов',
    bottlenecksTitle: 'Время приготовления по блюдам (самые долгие)',
    bottlenecksEmpty: 'Отмечайте статусы Готовится → Готово на экране кухни KDS, чтобы видеть время по блюдам.',
    dishCol: 'Блюдо',
    ordersCol: 'Заказы',
    actualCol: 'Ср. время',
    targetCol: 'Норма',
    tablesTitle: 'Эффективность столиков и залов',
    tableCol: 'Стол',
    floorCol: 'Зал',
    tabsCol: 'Счета',
    dwellCol: 'Ср. визит',
    revCol: 'Выручка',
    fullPosHeading: 'Полная аналитика продаж и выручки (аналог анализа POS)',
    emptyTitle: 'В этом месяце ещё нет заказов Live',
    emptyDesc:
      'Как только гости начнут сканировать QR-коды или прикладывать телефоны к NFC-чипам на столиках, все продажи, время кухни и поведение клиентов появятся здесь автоматически — без загрузки CSV.',
    emptyCta: 'Открыть Live',
    loadingText: 'Загрузка облачной аналитики Live…',
  },
} as const;

export function LiveAnalyticsLoading() {
  const locale = useLocale();
  return (
    <div className="workspace-loading-shell" role="status" aria-live="polite">
      <span>{copy[locale].loadingText}</span>
    </div>
  );
}

export function LiveAnalyticsEmptyState({ mode = 'workspace' }: { mode?: 'workspace' | 'demo' }) {
  const locale = useLocale();
  const w = copy[locale];
  const liveHref = localizedPath(mode === 'demo' ? '/demo-live' : '/live', locale);

  return (
    <div className="live-analytics-empty">
      <div className="live-analytics-empty-icon">
        <Radio size={26} />
      </div>
      <h2>{w.emptyTitle}</h2>
      <p>{w.emptyDesc}</p>
      <a href={liveHref} target="_blank" rel="noopener noreferrer" className="demo-button">
        <Radio size={15} />
        <span>{w.emptyCta}</span>
        <ArrowUpRight size={15} />
      </a>
    </div>
  );
}

export default function LiveOpsInsightsView({
  payload,
  mode = 'workspace',
  refreshing = false,
  onRefresh,
}: {
  payload: LiveAnalyticsPayload;
  mode?: 'workspace' | 'demo';
  refreshing?: boolean;
  onRefresh?: () => void;
}) {
  const locale = useLocale();
  const uiCurrency = useRegionalSettings();
  const intlLocale = locale === 'pl' ? 'pl-PL' : locale === 'ru' ? 'ru-RU' : 'en-GB';
  const fmtMoney = (v: number) => formatMoney(v, uiCurrency || payload.currency, intlLocale);
  const w = copy[locale];
  const ins = payload.insights;

  const fmtMin = (v: number | null) => (v === null ? w.noData : `${v.toFixed(1)} ${w.minUnit}`);
  const fmtSec = (v: number | null) => (v === null ? w.noData : `${v} ${w.secUnit}`);
  const fmtPct = (v: number | null) => (v === null ? w.noData : `${v.toFixed(1)}%`);

  return (
    <div className="live-ops-analytics">
      {/* Cloud Telemetry Status Strip */}
      <div className="live-ops-header-bar">
        <div className="live-ops-header-meta">
          <span className="live-ops-cloud-pill">
            <span className="workspace-live-dot" />
            {mode === 'demo' ? w.demoBadge : w.cloudBadge}
          </span>
          <strong className="live-ops-venue-name">{payload.venueName}</strong>
          {ins.openSessionsCount > 0 && (
            <span className="live-ops-open-pill">{w.openTabsNote(ins.openSessionsCount)}</span>
          )}
          {payload.cached && <span className="live-ops-cached-note">{w.cachedNote}</span>}
        </div>
        {onRefresh && (
          <button
            type="button"
            className="demo-button demo-button-secondary"
            disabled={refreshing}
            onClick={onRefresh}
            style={{ minHeight: 32, padding: '5px 11px' }}
          >
            <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
            <span>{w.refresh}</span>
          </button>
        )}
      </div>

      {/* Kitchen & Service Speed KPIs */}
      <h2 className="report-section-heading" style={{ marginTop: 14 }}>
        {w.sectionTitle}
      </h2>
      <div className="report-kpis">
        <div className="report-kpi">
          <Flame size={19} strokeWidth={1.7} className="report-kpi-icon" />
          <p className="report-kpi-label">{w.kpiPrep}</p>
          <p className="report-kpi-value">{fmtMin(ins.avgPrepMinutes)}</p>
          <p className="report-kpi-note">{w.kpiPrepSub}</p>
        </div>

        <div className="report-kpi">
          <CheckCircle2 size={19} strokeWidth={1.7} className="report-kpi-icon" />
          <p className="report-kpi-label">{w.kpiConfirm}</p>
          <p className="report-kpi-value">{fmtMin(ins.avgConfirmMinutes)}</p>
          <p className="report-kpi-note">{w.kpiConfirmSub}</p>
        </div>

        <div className="report-kpi">
          <Timer size={19} strokeWidth={1.7} className="report-kpi-icon" />
          <p className="report-kpi-label">{w.kpiTotalWait}</p>
          <p className="report-kpi-value">{fmtMin(ins.avgTotalWaitMinutes)}</p>
          <p className="report-kpi-note">{w.kpiTotalWaitSub(fmtMin(ins.avgRunnerMinutes))}</p>
        </div>

        <div className="report-kpi">
          <BellRing size={19} strokeWidth={1.7} className="report-kpi-icon" />
          <p className="report-kpi-label">{w.kpiWaiter}</p>
          <p className="report-kpi-value">{fmtSec(ins.avgWaiterResponseSec)}</p>
          <p className="report-kpi-note">{w.kpiWaiterSub(ins.waiterCallsTotal)}</p>
        </div>

        <div className="report-kpi">
          <Repeat size={19} strokeWidth={1.7} className="report-kpi-icon" />
          <p className="report-kpi-label">{w.kpiUpsell}</p>
          <p className="report-kpi-value">{fmtPct(ins.multiRoundRate)}</p>
          <p className="report-kpi-note">
            {w.kpiUpsellSub(fmtMoney(ins.extraRoundRevenue))}
          </p>
        </div>
      </div>

      {/* Customer Behavior Funnel + Kitchen Dish Speed */}
      <div className="report-grid">
        <section className="report-card">
          <h3 className="report-card-title">{w.behaviorTitle}</h3>
          <div className="live-ops-behavior-grid">
            <div className="live-ops-stat-tile">
              <Smartphone size={15} />
              <span>{w.scans}</span>
              <strong>{ins.hubScans.toLocaleString(locale)}</strong>
            </div>
            <div className="live-ops-stat-tile">
              <Utensils size={15} />
              <span>{w.conversion}</span>
              <strong>{fmtPct(ins.scanToOrderRate)}</strong>
            </div>
            <div className="live-ops-stat-tile">
              <Clock size={15} />
              <span>{w.avgDwell}</span>
              <strong>{fmtMin(ins.avgDwellMinutes)}</strong>
            </div>
            <div className="live-ops-stat-tile">
              <Repeat size={15} />
              <span>{w.avgRounds}</span>
              <strong>{ins.avgRoundsPerSession ?? w.noData}</strong>
            </div>
            <div className="live-ops-stat-tile">
              <Wifi size={15} />
              <span>{w.wifiCopies}</span>
              <strong>{ins.wifiCopies.toLocaleString(locale)}</strong>
            </div>
            <div className="live-ops-stat-tile">
              <Star size={15} />
              <span>{w.reviewClicks}</span>
              <strong>{ins.reviewClicks.toLocaleString(locale)}</strong>
            </div>
          </div>
          <div className="live-ops-footer-row">
            <span>{w.menuViews}: <strong>{ins.menuViews.toLocaleString(locale)}</strong></span>
            <span>
              {w.declineRate}: <strong>{fmtPct(ins.declineRate)}</strong> ({ins.declinedOrders})
            </span>
          </div>
        </section>

        <section className="report-card">
          <h3 className="report-card-title">{w.bottlenecksTitle}</h3>
          {ins.slowestDishes.length === 0 ? (
            <p className="demo-muted" style={{ padding: '16px 0' }}>
              <ChefHat size={16} style={{ display: 'inline', marginRight: 6 }} />
              {w.bottlenecksEmpty}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr>
                    <th className="text-left">{w.dishCol}</th>
                    <th className="text-right">{w.ordersCol}</th>
                    <th className="text-right">{w.actualCol}</th>
                    <th className="text-right">{w.targetCol}</th>
                  </tr>
                </thead>
                <tbody>
                  {ins.slowestDishes.map(dish => {
                    const overTarget = dish.targetMinutes !== null && dish.avgPrepMinutes > dish.targetMinutes + 1.5;
                    return (
                      <tr key={`${dish.dishName}-${dish.category}`}>
                        <td>
                          <strong>{dish.dishName}</strong>
                          <span style={{ display: 'block', fontSize: 10, color: '#7c7b6f' }}>{dish.category}</span>
                        </td>
                        <td className="text-right">{dish.ordersCount}</td>
                        <td
                          className="text-right font-bold"
                          style={{ color: overTarget ? '#b43c2f' : '#205d40' }}
                        >
                          {dish.avgPrepMinutes.toFixed(1)} {w.minUnit}
                        </td>
                        <td className="text-right" style={{ color: '#7c7b6f' }}>
                          {dish.targetMinutes !== null ? `${dish.targetMinutes} ${w.minUnit}` : w.noData}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Table & Floor Zone Performance */}
      {ins.tablePerformance.length > 0 && (
        <section className="report-card" style={{ marginTop: 14 }}>
          <h3 className="report-card-title">{w.tablesTitle}</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="text-left">{w.tableCol}</th>
                  <th className="text-left">{w.floorCol}</th>
                  <th className="text-right">{w.tabsCol}</th>
                  <th className="text-right">{w.ordersCol}</th>
                  <th className="text-right">{w.dwellCol}</th>
                  <th className="text-right">{w.revCol}</th>
                </tr>
              </thead>
              <tbody>
                {ins.tablePerformance.map(row => (
                  <tr key={`${row.floorName}-${row.tableNumber}`}>
                    <td className="font-bold">#{row.tableNumber}</td>
                    <td>{row.floorName}</td>
                    <td className="text-right">{row.sessions}</td>
                    <td className="text-right">{row.orders}</td>
                    <td className="text-right">{fmtMin(row.avgDwellMinutes)}</td>
                    <td className="text-right font-bold">
                      {fmtMoney(row.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Divider Heading into Full POS-Equivalent ReportView */}
      <h2 className="report-section-heading" style={{ marginTop: 24 }}>
        {w.fullPosHeading}
      </h2>
    </div>
  );
}
