'use client';
import { formatMoney, getCurrency, getSettings } from '@/utils/global-settings';
import { useRegionalSettings } from '@/i18n/useRegionalSettings';
import { unitShort } from '@/i18n/units';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Package, Plus, RotateCcw } from 'lucide-react';
import { useWorkspacePeriod } from '@/i18n/WorkspacePeriod';
import { monthWindow, today } from '@/utils/workspace/dates';
import { inventoryStats, type InventoryItem, type Movement } from '@/utils/inventory/math';
import MonthPicker from '@/components/workspace/MonthPicker';
import Dialog from '@/components/workspace/Dialog';
import { DemoFooter, SubscribeDialog } from '@/components/demo/DemoExperience';

const money = (n: number) => formatMoney(n, getCurrency(), 'pl-PL');
const num = (n: number) => n.toLocaleString('pl-PL', { maximumFractionDigits: 3 });
const names = { order: 'Zakup / dostawa', use: 'Zużycie', waste: 'Strata', adjustment: 'Korekta stanu' };
const entryKinds: [('order' | 'waste'), string][] = [
  ['order', 'Zakup / dostawa'],
  ['waste', 'Strata'],
];

export default function DemoInventoryClient({
  items,
  initialMovements,
  referenceDate = '2026-10-31',
}: {
  items: InventoryItem[];
  initialMovements: Movement[];
  referenceDate?: string;
}) {
  useRegionalSettings();
  const { period } = useWorkspacePeriod();
  const [simulatedMovements, setSimulatedMovements] = useState<Movement[]>([]);
  const [compare, setCompare] = useState('2026-09');
  const [comparing, setComparing] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [history, setHistory] = useState<string | null>(null);
  const [order, setOrder] = useState<InventoryItem | null>(null);
  const [notice, setNotice] = useState('');
  const [feature, setFeature] = useState<string | null>(null);
  const [movement, setMovement] = useState({ kind: 'order' as Movement['kind'], date: '2026-10-15', quantity: 1, notes: '' });

  const movements = simulatedMovements.length ? [...simulatedMovements, ...initialMovements] : initialMovements;
  const range = monthWindow(period, referenceDate);
  const otherRange = monthWindow(compare, referenceDate);
  if (period === referenceDate.slice(0, 7)) {
    const comparable = compare + '-' + referenceDate.slice(8);
    if (comparable < otherRange.end) otherRange.end = comparable;
  }

  const stats = (item: InventoryItem, p = range) =>
    inventoryStats(movements, item.id, p.start, p.end, Number(item.opening_stock || 0), item.opening_stock_date);
  const total = items.reduce(
    (s, i) => {
      const r = stats(i);
      return { spend: s.spend + r.spend, waste: s.waste + r.waste, orders: s.orders + r.orders };
    },
    { spend: 0, waste: 0, orders: 0 },
  );

  const filtered = items.filter(
    i =>
      (category === 'all' || i.kind === category) &&
      (i.name + ' ' + i.supplier_name).toLowerCase().includes(query.toLowerCase()),
  );

  function newOrder(item: InventoryItem) {
    const liveToday = today(getSettings().timeZone);
    setOrder(item);
    setMovement({
      kind: 'order',
      date: liveToday < '2027-12-31' ? liveToday : '2027-12-31',
      quantity: 1,
      notes: '',
    });
  }

  function simulateMovement(item: InventoryItem) {
    if (!Number.isFinite(movement.quantity) || !movement.quantity) return;
    const isOrder = movement.kind === 'order';
    const baseQty = isOrder ? movement.quantity * item.purchase_base_quantity : movement.quantity;
    const cost = isOrder
      ? (item.purchase_price ?? 0) * movement.quantity
      : (item.price ?? 0) * Math.abs(movement.quantity);
    const entry: Movement = {
      id: 'demo-sim-' + Date.now(),
      item_id: item.id,
      kind: movement.kind,
      occurred_on: movement.date,
      quantity: movement.quantity,
      base_quantity: baseQty,
      base_unit: item.unit,
      cost,
      package_label: isOrder
        ? `${num(item.purchase_quantity)} ${unitShort(item.purchase_unit, 'pl')}`
        : unitShort(item.unit, 'pl'),
      notes: movement.notes || 'Podgląd demo',
      created_at: new Date().toISOString(),
    };
    setSimulatedMovements(prev => [entry, ...prev]);
    setOrder(null);
    setHistory(item.id);
    setNotice('Podgląd zaktualizowany lokalnie. Zmiany w demo nie są zapisywane w bazie.');
  }

  return (
    <main className="demo-shell demo-has-floating">
      <div className="demo-container pb-24">
        <h1 className="sr-only">Oprogramowanie do zarządzania magazynem restauracji</h1>
        <div className="inventory-period-tools">
          <label>
            <input type="checkbox" checked={comparing} onChange={e => setComparing(e.target.checked)} /> Porównaj miesiące
          </label>
          {comparing && <MonthPicker value={compare} onChange={setCompare} label="Porównaj z" />}
          <span className="demo-muted">
            {range.start} — {range.end >= range.start ? range.end : 'miesiąc jeszcze się nie rozpoczął'}
          </span>
          {simulatedMovements.length > 0 && (
            <button
              type="button"
              className="demo-button demo-button-secondary"
              onClick={() => {
                setSimulatedMovements([]);
                setNotice('');
              }}
            >
              <RotateCcw size={14} /> Resetuj podgląd
            </button>
          )}
        </div>

        {notice && (
          <p role="status" className="demo-muted my-3">
            {notice}
          </p>
        )}

        <section id="inventory-summary" className="demo-kpis mt-5" aria-label="Podsumowanie całego magazynu">
          <div className="demo-kpi demo-kpi-feature">
            <span>Produkty w magazynie</span>
            <strong>{items.length}</strong>
            <button
              type="button"
              className="demo-button"
              onClick={() => setFeature('Dodawanie produktów magazynowych')}
            >
              <Plus size={16} /> Dodaj produkt
            </button>
          </div>
          <div className="demo-kpi">
            <span>Zakupy w okresie</span>
            <strong>{money(total.spend)}</strong>
            <small>Ceny zapisane przy zakupie</small>
          </div>
          <div className="demo-kpi">
            <span>Liczba dostaw</span>
            <strong>{total.orders}</strong>
            <small>{period}</small>
          </div>
          <div className="demo-kpi demo-kpi-waste">
            <span>Zarejestrowane straty</span>
            <strong>{money(total.waste)}</strong>
            <small>Koszt zapisany w chwili zgłoszenia</small>
          </div>
        </section>

        <div className="demo-toolbar">
          <input
            aria-label="Szukaj produktu"
            className="demo-input"
            placeholder="Produkt lub dostawca…"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          <select
            aria-label="Kategoria magazynu"
            className="demo-input"
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            <option value="all">Wszystkie kategorie</option>
            <option value="food">Żywność</option>
            <option value="drink">Napoje / bar</option>
            <option value="cleaning">Czystość / higiena</option>
            <option value="other">Pozostałe</option>
          </select>
          <Link href="/demo/kitchen" className="demo-button demo-button-secondary">
            Otwórz kuchnię
          </Link>
        </div>

        <p className="demo-muted mb-4">
          Stan = stan początkowy + dostawy − straty. Zapis zakupu nie wysyła zamówienia do dostawcy. Sprzedaż z POS nie odejmuje stanów automatycznie.
        </p>

        {!filtered.length ? (
          <p className="demo-empty">Brak produktów. Dodaj pierwszy produkt lub zmień filtry.</p>
        ) : (
          <div id="inventory-items" className="workspace-inventory-grid">
            {filtered.map(item => {
              const s = stats(item);
              const previous = stats(item, otherRange);
              return (
                <article key={item.id} className="demo-card">
                  <div className="flex flex-wrap gap-4 items-start">
                    {item.image_url ? (
                      <Image
                        unoptimized
                        src={item.image_url}
                        alt={item.name}
                        width={64}
                        height={64}
                        className="rounded-xl object-cover"
                      />
                    ) : (
                      <Package size={42} />
                    )}
                    <div className="flex-1 min-w-40">
                      <h2 className="text-xl font-bold">{item.name}</h2>
                      <p>
                        {item.purchase_price === null ? 'Uzupełnij cenę' : money(item.purchase_price)} za{' '}
                        {num(item.purchase_quantity)} {unitShort(item.purchase_unit, 'pl')}
                        {item.purchase_unit === 'opak'
                          ? ` × ${item.units_per_pack} × ${item.content_quantity} ${unitShort(item.content_unit, 'pl')}`
                          : ''}
                      </p>
                      <p className="demo-muted">
                        {item.price === null ? 'Brak ceny bazowej' : money(item.price) + ' / ' + unitShort(item.unit, 'pl')} ·{' '}
                        {item.supplier_name || 'Bez dostawcy'}
                      </p>
                      {item.supplier_contact && <p className="text-sm">{item.supplier_contact}</p>}
                      {item.description && <p className="text-sm mt-2">{item.description}</p>}
                      {item.notes && <p className="demo-muted mt-2">{item.notes}</p>}
                    </div>
                    <div>
                      <small>Stan na {range.end}</small>
                      <strong className={'block text-2xl ' + (s.stock < 0 ? 'text-red-800' : '')}>
                        {num(s.stock)} {unitShort(item.unit, 'pl')}
                      </strong>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-4 text-sm">
                    <p>
                      Stan początkowy
                      <br />
                      <strong>
                        {num(s.opening)} {unitShort(item.unit, 'pl')}
                      </strong>
                    </p>
                    <p>
                      Zakupy
                      <br />
                      <strong>{money(s.spend)}</strong>
                    </p>
                    <p>
                      Dostarczono
                      <br />
                      <strong>
                        {num(s.purchased)} {unitShort(item.unit, 'pl')}
                      </strong>
                    </p>
                    <p>
                      Dostawy
                      <br />
                      <strong>{s.orders}</strong>
                    </p>
                    <p>
                      Straty
                      <br />
                      <strong>{money(s.waste)}</strong>
                    </p>
                  </div>

                  {comparing && (
                    <p className="demo-stock-note">
                      {otherRange.start} — {otherRange.end}: zakupy {money(previous.spend)}, dostarczono{' '}
                      {num(previous.purchased)} {unitShort(item.unit, 'pl')}, straty {money(previous.waste)}. Zmiana wydatków:{' '}
                      {money(s.spend - previous.spend)}
                      {previous.spend > 0 ? ' (' + num(((s.spend - previous.spend) / previous.spend) * 100) + '%)' : ''}.
                    </p>
                  )}

                  <div className="demo-actions">
                    <button type="button" className="demo-button" onClick={() => newOrder(item)}>
                      Dodaj zakup / dostawę
                    </button>
                    <button
                      type="button"
                      className="demo-button demo-button-secondary"
                      aria-expanded={history === item.id}
                      onClick={() => setHistory(history === item.id ? null : item.id)}
                    >
                      Historia zamówień i ruchów
                    </button>
                    <button
                      type="button"
                      className="demo-button demo-button-secondary"
                      onClick={() => setFeature('Edycja produktów magazynowych')}
                    >
                      Edytuj produkt
                    </button>
                  </div>

                  {history === item.id && (
                    <div className="mt-4">
                      <h3 className="font-bold">Historia · {period}</h3>
                      <p className="demo-muted">Wpisy zachowują ilości i ceny z chwili zapisu.</p>
                      {movements
                        .filter(m => m.item_id === item.id && m.occurred_on >= range.start && m.occurred_on <= range.end)
                        .map(m => (
                          <div key={m.id} className="border-t py-3 mt-2 flex flex-wrap justify-between gap-2">
                            <span>
                              {m.occurred_on} · {names[m.kind]}
                              <small className="block">{m.notes}</small>
                            </span>
                            <span>
                              {num(m.quantity)} × {m.package_label} = {num(m.base_quantity)} {unitShort(m.base_unit, 'pl')}
                              <strong className="block">{money(m.cost)}</strong>
                            </span>
                          </div>
                        ))}
                      <button type="button" className="demo-button mt-3" onClick={() => newOrder(item)}>
                        Dodaj nowy wpis
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        <DemoFooter />

        <button
          type="button"
          className="demo-button workspace-mobile-fab"
          onClick={() => setFeature('Dodawanie produktów magazynowych')}
        >
          <Plus size={18} /> Dodaj produkt
        </button>

        {order && (
          <Dialog title={'Historia: ' + order.name} onClose={() => setOrder(null)}>
            <form
              onSubmit={e => {
                e.preventDefault();
                simulateMovement(order);
              }}
            >
              <fieldset className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label>
                  Rodzaj
                  <select
                    className="demo-input w-full"
                    value={movement.kind}
                    onChange={e => setMovement(m => ({ ...m, kind: e.target.value as Movement['kind'] }))}
                  >
                    {entryKinds.map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Data
                  <input
                    required
                    className="demo-input w-full"
                    type="date"
                    min="2025-01-01"
                    max={today(getSettings().timeZone) < '2027-12-31' ? today(getSettings().timeZone) : '2027-12-31'}
                    value={movement.date}
                    onChange={e => setMovement(m => ({ ...m, date: e.target.value }))}
                  />
                </label>
                <label>
                  {movement.kind === 'order'
                    ? 'Liczba zakupionych porcji / opakowań'
                    : 'Ilość w ' + unitShort(order.unit, 'pl')}
                  <input
                    required
                    className="demo-input w-full"
                    type="number"
                    step="any"
                    min={0.0001}
                    value={movement.quantity}
                    onChange={e => setMovement(m => ({ ...m, quantity: Number(e.target.value) }))}
                  />
                </label>
                <label>
                  Notatka
                  <textarea
                    className="demo-input w-full"
                    value={movement.notes}
                    onChange={e => setMovement(m => ({ ...m, notes: e.target.value }))}
                  />
                </label>
              </fieldset>
              <p className="demo-stock-note">
                {movement.kind === 'order'
                  ? `Jedna pozycja zakupu = ${order.purchase_quantity} ${unitShort(order.purchase_unit, 'pl')}, razem ${num(order.purchase_base_quantity)} ${unitShort(order.unit, 'pl')}. Koszt: ${order.purchase_price === null ? 'uzupełnij cenę' : money(order.purchase_price * movement.quantity)}.`
                  : 'Strata zmniejsza aktualny stan magazynowy i zapisuje koszt w historii.'}{' '}
                Podgląd demo — zmiany przeliczają się lokalnie i nie są zapisywane.
              </p>
              <div className="demo-actions">
                <button type="submit" className="demo-button">
                  Przetestuj w demo
                </button>
                <button
                  type="button"
                  className="demo-button demo-button-secondary"
                  onClick={() => {
                    setOrder(null);
                    setFeature('Zapis historii magazynowej');
                  }}
                >
                  Zapisz w bazie (subskrypcja)
                </button>
              </div>
            </form>
          </Dialog>
        )}
      </div>
      {feature && <SubscribeDialog feature={feature} onClose={() => setFeature(null)} />}
    </main>
  );
}
