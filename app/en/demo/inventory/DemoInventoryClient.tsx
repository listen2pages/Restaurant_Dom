'use client';
import { formatMoney, getCurrency, getSettings } from '@/utils/global-settings';
import { useRegionalSettings } from '@/i18n/useRegionalSettings';
import { unitShort } from '@/i18n/units';

import { useState } from 'react';
import Link from "@/i18n/navigation";
import Image from 'next/image';
import { Package, Plus, RotateCcw } from 'lucide-react';
import { useWorkspacePeriod } from '@/i18n/WorkspacePeriod';
import { monthWindow, today } from '@/utils/workspace/dates';
import { inventoryStats, type InventoryItem, type Movement } from '@/utils/inventory/math';
import MonthPicker from "@/localized/en/components/workspace/MonthPicker";
import Dialog from "@/localized/en/components/workspace/Dialog";
import { DemoFooter, SubscribeDialog } from "@/localized/en/components/demo/DemoExperience";

const money = (n: number) => formatMoney(n, getCurrency(), "en-GB");
const num = (n: number) => n.toLocaleString("en-GB", { maximumFractionDigits: 3 });
const names = { order: "Purchase / delivery", use: "Usage", waste: "Waste", adjustment: "Stock adjustment" };
const entryKinds: [('order' | 'waste'), string][] = [
  ['order', "Purchase / delivery"],
  ['waste', "Waste"],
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
        ? `${num(item.purchase_quantity)} ${unitShort(item.purchase_unit, "en")}`
        : unitShort(item.unit, "en"),
      notes: movement.notes || "Demo preview",
      created_at: new Date().toISOString(),
    };
    setSimulatedMovements(prev => [entry, ...prev]);
    setOrder(null);
    setHistory(item.id);
    setNotice("Preview updated locally. Demo changes are not saved to the database.");
  }

  return (
    <main className="demo-shell demo-has-floating">
      <div className="demo-container pb-24">
        <h1 className="sr-only">{"Restaurant stock management software"}</h1>
        <div className="inventory-period-tools">
          <label>
            <input type="checkbox" checked={comparing} onChange={e => setComparing(e.target.checked)} /> {" Compare months "}</label>
          {comparing && <MonthPicker value={compare} onChange={setCompare} label="Compare with" />}
          <span className="demo-muted">
            {range.start} — {range.end >= range.start ? range.end : "month has not started yet"}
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
              <RotateCcw size={14} /> {" Reset preview "}</button>
          )}
        </div>

        {notice && (
          <p role="status" className="demo-muted my-3">
            {notice}
          </p>
        )}

        <section id="inventory-summary" className="demo-kpis mt-5" aria-label="Entire inventory summary">
          <div className="demo-kpi demo-kpi-feature">
            <span>{"Products in stock"}</span>
            <strong>{items.length}</strong>
            <button
              type="button"
              className="demo-button"
              onClick={() => setFeature("Add inventory products")}
            >
              <Plus size={16} /> {" Add product "}</button>
          </div>
          <div className="demo-kpi">
            <span>{"Purchases in period"}</span>
            <strong>{money(total.spend)}</strong>
            <small>{"Prices recorded at purchase"}</small>
          </div>
          <div className="demo-kpi">
            <span>{"Delivery count"}</span>
            <strong>{total.orders}</strong>
            <small>{period}</small>
          </div>
          <div className="demo-kpi demo-kpi-waste">
            <span>{"Recorded losses"}</span>
            <strong>{money(total.waste)}</strong>
            <small>{"Cost recorded at the time of entry"}</small>
          </div>
        </section>

        <div className="demo-toolbar">
          <input
            aria-label="Search product"
            className="demo-input"
            placeholder="Product or supplier…"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          <select
            aria-label="Inventory category"
            className="demo-input"
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            <option value="all">{"All categories"}</option>
            <option value="food">{"Food"}</option>
            <option value="drink">{"Drinks / bar"}</option>
            <option value="cleaning">{"Cleaning / hygiene"}</option>
            <option value="other">{"Other"}</option>
          </select>
          <Link href="/demo/kitchen" className="demo-button demo-button-secondary">
            {" Open kitchen "}</Link>
        </div>

        <p className="demo-muted mb-4">
          {" Stock = opening stock + deliveries − waste. Saving a purchase does not send an order to the supplier. POS sales do not deduct stock automatically. "}</p>

        {!filtered.length ? (
          <p className="demo-empty">{"No products. Add your first product or change filters."}</p>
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
                        {item.purchase_price === null ? "Enter price" : money(item.purchase_price)} {" for"}{' '}
                        {num(item.purchase_quantity)} {unitShort(item.purchase_unit, "en")}
                        {item.purchase_unit === 'opak'
                          ? ` × ${item.units_per_pack} × ${item.content_quantity} ${unitShort(item.content_unit, "en")}`
                          : ''}
                      </p>
                      <p className="demo-muted">
                        {item.price === null ? "No base price" : money(item.price) + ' / ' + unitShort(item.unit, "en")} ·{' '}
                        {item.supplier_name || "No supplier"}
                      </p>
                      {item.supplier_contact && <p className="text-sm">{item.supplier_contact}</p>}
                      {item.description && <p className="text-sm mt-2">{item.description}</p>}
                      {item.notes && <p className="demo-muted mt-2">{item.notes}</p>}
                    </div>
                    <div>
                      <small>{"Stock as of "}{range.end}</small>
                      <strong className={'block text-2xl ' + (s.stock < 0 ? 'text-red-800' : '')}>
                        {num(s.stock)} {unitShort(item.unit, "en")}
                      </strong>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-4 text-sm">
                    <p>
                      {" Opening stock "}<br />
                      <strong>
                        {num(s.opening)} {unitShort(item.unit, "en")}
                      </strong>
                    </p>
                    <p>
                      {" Purchases "}<br />
                      <strong>{money(s.spend)}</strong>
                    </p>
                    <p>
                      {" Delivered "}<br />
                      <strong>
                        {num(s.purchased)} {unitShort(item.unit, "en")}
                      </strong>
                    </p>
                    <p>
                      {" Deliveries "}<br />
                      <strong>{s.orders}</strong>
                    </p>
                    <p>
                      {" Losses "}<br />
                      <strong>{money(s.waste)}</strong>
                    </p>
                  </div>

                  {comparing && (
                    <p className="demo-stock-note">
                      {otherRange.start} — {otherRange.end}{": purchases "}{money(previous.spend)}{", delivered"}{' '}
                      {num(previous.purchased)} {unitShort(item.unit, "en")}{", losses "}{money(previous.waste)}{". Change in spending:"}{' '}
                      {money(s.spend - previous.spend)}
                      {previous.spend > 0 ? ' (' + num(((s.spend - previous.spend) / previous.spend) * 100) + '%)' : ''}.
                    </p>
                  )}

                  <div className="demo-actions">
                    <button type="button" className="demo-button" onClick={() => newOrder(item)}>
                      {" Add purchase / delivery "}</button>
                    <button
                      type="button"
                      className="demo-button demo-button-secondary"
                      aria-expanded={history === item.id}
                      onClick={() => setHistory(history === item.id ? null : item.id)}
                    >
                      {" Order and movement history "}</button>
                    <button
                      type="button"
                      className="demo-button demo-button-secondary"
                      onClick={() => setFeature("Editing inventory products")}
                    >
                      {" Edit product "}</button>
                  </div>

                  {history === item.id && (
                    <div className="mt-4">
                      <h3 className="font-bold">{"History · "}{period}</h3>
                      <p className="demo-muted">{"Entries retain quantities and prices from the time of recording."}</p>
                      {movements
                        .filter(m => m.item_id === item.id && m.occurred_on >= range.start && m.occurred_on <= range.end)
                        .map(m => (
                          <div key={m.id} className="border-t py-3 mt-2 flex flex-wrap justify-between gap-2">
                            <span>
                              {m.occurred_on} · {names[m.kind]}
                              <small className="block">{m.notes}</small>
                            </span>
                            <span>
                              {num(m.quantity)} × {m.package_label} = {num(m.base_quantity)} {unitShort(m.base_unit, "en")}
                              <strong className="block">{money(m.cost)}</strong>
                            </span>
                          </div>
                        ))}
                      <button type="button" className="demo-button mt-3" onClick={() => newOrder(item)}>
                        {" Add new entry "}</button>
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
          onClick={() => setFeature("Add inventory products")}
        >
          <Plus size={18} /> {" Add product "}</button>

        {order && (
          <Dialog title={"History: " + order.name} onClose={() => setOrder(null)}>
            <form
              onSubmit={e => {
                e.preventDefault();
                simulateMovement(order);
              }}
            >
              <fieldset className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label>
                  {" Type "}<select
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
                  {" Date "}<input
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
                    ? "Number of purchased portions / packs"
                    : "Quantity in " + unitShort(order.unit, "en")}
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
                  {" Note "}<textarea
                    className="demo-input w-full"
                    value={movement.notes}
                    onChange={e => setMovement(m => ({ ...m, notes: e.target.value }))}
                  />
                </label>
              </fieldset>
              <p className="demo-stock-note">
                {movement.kind === 'order'
                  ? `One purchase item = ${order.purchase_quantity} ${unitShort(order.purchase_unit, "en")}, total ${num(order.purchase_base_quantity)} ${unitShort(order.unit, "en")}. Cost: ${order.purchase_price === null ? "enter price" : money(order.purchase_price * movement.quantity)}.`
                  : "Waste reduces current physical stock and records the cost in history."}{' '}
                {" Demo preview — changes recalculate locally and are not saved. "}</p>
              <div className="demo-actions">
                <button type="submit" className="demo-button">
                  {" Test in demo "}</button>
                <button
                  type="button"
                  className="demo-button demo-button-secondary"
                  onClick={() => {
                    setOrder(null);
                    setFeature("Saving inventory history");
                  }}
                >
                  {" Save to account (subscription) "}</button>
              </div>
            </form>
          </Dialog>
        )}
      </div>
      {feature && <SubscribeDialog feature={feature} onClose={() => setFeature(null)} />}
    </main>
  );
}
