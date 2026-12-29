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
import MonthPicker from "@/localized/ru/components/workspace/MonthPicker";
import Dialog from "@/localized/ru/components/workspace/Dialog";
import { DemoFooter, SubscribeDialog } from "@/localized/ru/components/demo/DemoExperience";

const money = (n: number) => formatMoney(n, getCurrency(), "ru-RU");
const num = (n: number) => n.toLocaleString("ru-RU", { maximumFractionDigits: 3 });
const names = { order: "Закупка / поставка", use: "Расход", waste: "Списание", adjustment: "Корректировка остатка" };
const entryKinds: [('order' | 'waste'), string][] = [
  ['order', "Закупка / поставка"],
  ['waste', "Списание"],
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
        ? `${num(item.purchase_quantity)} ${unitShort(item.purchase_unit, "ru")}`
        : unitShort(item.unit, "ru"),
      notes: movement.notes || "Демо-просмотр",
      created_at: new Date().toISOString(),
    };
    setSimulatedMovements(prev => [entry, ...prev]);
    setOrder(null);
    setHistory(item.id);
    setNotice("Предпросмотр обновлён локально. Изменения в демо не сохраняются в базе.");
  }

  return (
    <main className="demo-shell demo-has-floating">
      <div className="demo-container pb-24">
        <h1 className="sr-only">{"Программа для управления складом ресторана"}</h1>
        <div className="inventory-period-tools">
          <label>
            <input type="checkbox" checked={comparing} onChange={e => setComparing(e.target.checked)} /> {" Сравнить месяцы "}</label>
          {comparing && <MonthPicker value={compare} onChange={setCompare} label="Сравнить с" />}
          <span className="demo-muted">
            {range.start} — {range.end >= range.start ? range.end : "месяц ещё не начался"}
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
              <RotateCcw size={14} /> {" Сбросить просмотр "}</button>
          )}
        </div>

        {notice && (
          <p role="status" className="demo-muted my-3">
            {notice}
          </p>
        )}

        <section id="inventory-summary" className="demo-kpis mt-5" aria-label="Сводка всего склада">
          <div className="demo-kpi demo-kpi-feature">
            <span>{"Товары на складе"}</span>
            <strong>{items.length}</strong>
            <button
              type="button"
              className="demo-button"
              onClick={() => setFeature("Добавление товаров склада")}
            >
              <Plus size={16} /> {" Добавить товар "}</button>
          </div>
          <div className="demo-kpi">
            <span>{"Закупки за период"}</span>
            <strong>{money(total.spend)}</strong>
            <small>{"Цены на момент закупки"}</small>
          </div>
          <div className="demo-kpi">
            <span>{"Количество поставок"}</span>
            <strong>{total.orders}</strong>
            <small>{period}</small>
          </div>
          <div className="demo-kpi demo-kpi-waste">
            <span>{"Записанные потери"}</span>
            <strong>{money(total.waste)}</strong>
            <small>{"Стоимость на момент записи"}</small>
          </div>
        </section>

        <div className="demo-toolbar">
          <input
            aria-label="Поиск товара"
            className="demo-input"
            placeholder="Товар или поставщик…"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          <select
            aria-label="Категория склада"
            className="demo-input"
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            <option value="all">{"Все категории"}</option>
            <option value="food">{"Продукты питания"}</option>
            <option value="drink">{"Напитки / бар"}</option>
            <option value="cleaning">{"Уборка / гигиена"}</option>
            <option value="other">{"Прочее"}</option>
          </select>
          <Link href="/demo/kitchen" className="demo-button demo-button-secondary">
            {" Открыть кухню "}</Link>
        </div>

        <p className="demo-muted mb-4">
          {" Остаток = начальный остаток + поставки − списания. Сохранение закупки не отправляет заказ поставщику. Продажи POS не списывают остатки автоматически. "}</p>

        {!filtered.length ? (
          <p className="demo-empty">{"Товаров нет. Добавьте первый товар или измените фильтры."}</p>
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
                        {item.purchase_price === null ? "Укажите цену" : money(item.purchase_price)} {" за"}{' '}
                        {num(item.purchase_quantity)} {unitShort(item.purchase_unit, "ru")}
                        {item.purchase_unit === 'opak'
                          ? ` × ${item.units_per_pack} × ${item.content_quantity} ${unitShort(item.content_unit, "ru")}`
                          : ''}
                      </p>
                      <p className="demo-muted">
                        {item.price === null ? "Нет базовой цены" : money(item.price) + ' / ' + unitShort(item.unit, "ru")} ·{' '}
                        {item.supplier_name || "Без поставщика"}
                      </p>
                      {item.supplier_contact && <p className="text-sm">{item.supplier_contact}</p>}
                      {item.description && <p className="text-sm mt-2">{item.description}</p>}
                      {item.notes && <p className="demo-muted mt-2">{item.notes}</p>}
                    </div>
                    <div>
                      <small>{"Остаток на "}{range.end}</small>
                      <strong className={'block text-2xl ' + (s.stock < 0 ? 'text-red-800' : '')}>
                        {num(s.stock)} {unitShort(item.unit, "ru")}
                      </strong>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-4 text-sm">
                    <p>
                      {" Начальный остаток "}<br />
                      <strong>
                        {num(s.opening)} {unitShort(item.unit, "ru")}
                      </strong>
                    </p>
                    <p>
                      {" Закупки "}<br />
                      <strong>{money(s.spend)}</strong>
                    </p>
                    <p>
                      {" Поставлено "}<br />
                      <strong>
                        {num(s.purchased)} {unitShort(item.unit, "ru")}
                      </strong>
                    </p>
                    <p>
                      {" Поставки "}<br />
                      <strong>{s.orders}</strong>
                    </p>
                    <p>
                      {" Потери "}<br />
                      <strong>{money(s.waste)}</strong>
                    </p>
                  </div>

                  {comparing && (
                    <p className="demo-stock-note">
                      {otherRange.start} — {otherRange.end}{": закупки "}{money(previous.spend)}{", поставлено"}{' '}
                      {num(previous.purchased)} {unitShort(item.unit, "ru")}{", потери "}{money(previous.waste)}{". Изменение расходов:"}{' '}
                      {money(s.spend - previous.spend)}
                      {previous.spend > 0 ? ' (' + num(((s.spend - previous.spend) / previous.spend) * 100) + '%)' : ''}.
                    </p>
                  )}

                  <div className="demo-actions">
                    <button type="button" className="demo-button" onClick={() => newOrder(item)}>
                      {" Добавить закупку / поставку "}</button>
                    <button
                      type="button"
                      className="demo-button demo-button-secondary"
                      aria-expanded={history === item.id}
                      onClick={() => setHistory(history === item.id ? null : item.id)}
                    >
                      {" История заказов и движений "}</button>
                    <button
                      type="button"
                      className="demo-button demo-button-secondary"
                      onClick={() => setFeature("Редактирование товаров склада")}
                    >
                      {" Изменить товар "}</button>
                  </div>

                  {history === item.id && (
                    <div className="mt-4">
                      <h3 className="font-bold">{"История · "}{period}</h3>
                      <p className="demo-muted">{"Записи сохраняют количества и цены на момент внесения."}</p>
                      {movements
                        .filter(m => m.item_id === item.id && m.occurred_on >= range.start && m.occurred_on <= range.end)
                        .map(m => (
                          <div key={m.id} className="border-t py-3 mt-2 flex flex-wrap justify-between gap-2">
                            <span>
                              {m.occurred_on} · {names[m.kind]}
                              <small className="block">{m.notes}</small>
                            </span>
                            <span>
                              {num(m.quantity)} × {m.package_label} = {num(m.base_quantity)} {unitShort(m.base_unit, "ru")}
                              <strong className="block">{money(m.cost)}</strong>
                            </span>
                          </div>
                        ))}
                      <button type="button" className="demo-button mt-3" onClick={() => newOrder(item)}>
                        {" Добавить запись "}</button>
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
          onClick={() => setFeature("Добавление товаров склада")}
        >
          <Plus size={18} /> {" Добавить товар "}</button>

        {order && (
          <Dialog title={"История: " + order.name} onClose={() => setOrder(null)}>
            <form
              onSubmit={e => {
                e.preventDefault();
                simulateMovement(order);
              }}
            >
              <fieldset className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label>
                  {" Тип "}<select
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
                  {" Дата "}<input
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
                    ? "Количество купленных порций / упаковок"
                    : "Количество в " + unitShort(order.unit, "ru")}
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
                  {" Заметка "}<textarea
                    className="demo-input w-full"
                    value={movement.notes}
                    onChange={e => setMovement(m => ({ ...m, notes: e.target.value }))}
                  />
                </label>
              </fieldset>
              <p className="demo-stock-note">
                {movement.kind === 'order'
                  ? `Одна позиция закупки = ${order.purchase_quantity} ${unitShort(order.purchase_unit, "ru")}, всего ${num(order.purchase_base_quantity)} ${unitShort(order.unit, "ru")}. Стоимость: ${order.purchase_price === null ? "укажите цену" : money(order.purchase_price * movement.quantity)}.`
                  : "Списание уменьшает текущий остаток на складе и сохраняет стоимость в истории."}{' '}
                {" Демо-просмотр — изменения пересчитываются локально и не сохраняются. "}</p>
              <div className="demo-actions">
                <button type="submit" className="demo-button">
                  {" Протестировать в демо "}</button>
                <button
                  type="button"
                  className="demo-button demo-button-secondary"
                  onClick={() => {
                    setOrder(null);
                    setFeature("Сохранение истории склада");
                  }}
                >
                  {" Сохранить в аккаунте (подписка) "}</button>
              </div>
            </form>
          </Dialog>
        )}
      </div>
      {feature && <SubscribeDialog feature={feature} onClose={() => setFeature(null)} />}
    </main>
  );
}
