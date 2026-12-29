'use client';
import { useRegionalSettings } from '@/i18n/useRegionalSettings';
import { unitShort } from '@/i18n/units';
import { formatMoney, getCurrency } from '@/utils/global-settings';

import Link from "@/i18n/navigation";
import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { kitchenSummary, type Dish, type Ingredient } from '@/utils/kitchen/math';
import { DishCard } from "@/app/ru/home/kitchen/KitchenClient";
import RecipeDrawer from "@/app/ru/home/kitchen/RecipeDrawer";
import { DemoFooter, SubscribeDialog } from "@/localized/ru/components/demo/DemoExperience";

const money = (n: number | null) => (n === null ? "Нет данных" : formatMoney(n, getCurrency(), "ru-RU"));

export default function DemoKitchenClient({
  items,
  ingredients,
}: {
  items: Dish[];
  ingredients: Ingredient[];
}) {
  useRegionalSettings();
  const [query, setQuery] = useState('');
  const [view, setView] = useState<'category' | 'list'>('category');
  const [recipeId, setRecipeId] = useState<string | null>(null);
  const [feature, setFeature] = useState<string | null>(null);

  const summary = kitchenSummary(items, ingredients);
  const filtered = items.filter(i => (i.name + ' ' + i.category).toLowerCase().includes(query.toLowerCase()));
  const selectedRecipe = items.find(item => item.id === recipeId);
  const groups = view === 'list' ? ["Все позиции"] : [...new Set(filtered.map(i => i.category))];

  return (
    <main className="demo-shell demo-kitchen demo-has-floating">
      <div className="demo-container pb-24">
        <h1 className="sr-only">{"Программа для управления меню ресторана"}</h1>
        <div className="demo-mobile-first">
          <section className="demo-kpis demo-kitchen-stats" aria-label="Сводка меню">
            <div className="demo-kpi">
              <span>{"Количество позиций"}</span>
              <strong>{summary.count}</strong>
              <button
                type="button"
                className="demo-button mt-3"
                onClick={() => setFeature("Добавление позиций меню")}
              >
                <Plus size={16} /> {" Добавить позицию "}</button>
            </div>
            <div className="demo-kpi">
              <span>{"Средняя цена продажи"}</span>
              <strong>{money(summary.avgPrice)}</strong>
              <small>{"На позицию меню"}</small>
            </div>
            <div className="demo-kpi">
              <span>{"Средняя себестоимость порции"}</span>
              <strong>{money(summary.avgCost)}</strong>
              <small>{"Ингредиенты одной порции"}</small>
            </div>
            <div className="demo-kpi">
              <span>{"Средняя валовая маржа"}</span>
              <strong>{summary.avgMargin === null ? "Нет данных" : summary.avgMargin.toFixed(1) + '%'}</strong>
              <small>{"Приготовление: "}{summary.avgPrep === null ? "Нет данных" : summary.avgPrep.toFixed(0) + ' ' + "мин"}</small>
            </div>
          </section>

          <section id="kitchen-menu" className="demo-kitchen-cards mt-6">
            <div className="flex flex-wrap gap-3 mb-4">
              <label className="flex items-center gap-2">
                <Search size={18} />
                <input
                  className="demo-input min-w-0 w-full"
                  aria-label="Поиск блюда или категории"
                  placeholder="Поиск блюда или категории"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                />
              </label>
              <button
                type="button"
                className="demo-button demo-button-secondary"
                onClick={() => setView(view === 'list' ? 'category' : 'list')}
              >
                {view === 'list' ? "Группировать по категориям" : "Показать список"}
              </button>
            </div>

            {!filtered.length && (
              <p className="demo-empty" role="status">
                {" Подходящих блюд нет. Попробуйте другое название или категорию. "}</p>
            )}

            {groups.map(group => {
              const groupItems = filtered.filter(d => view === 'list' || d.category === group);
              if (!groupItems.length) return null;
              return (
                <div key={group} className="mb-6">
                  <div className="demo-section-head">
                    <h2>
                      {group} <span className="demo-badge">{groupItems.length}</span>
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {groupItems.map(d => (
                      <DishCard
                        key={d.id}
                        dish={d}
                        ingredients={ingredients}
                        onRecipe={() => setRecipeId(d.id)}
                        busy={false}
                        onEdit={() => setFeature("Редактирование блюд и рецептур")}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </section>
        </div>

        <section className="demo-card mt-5">
          <h2 className="text-xl font-bold">{"Импорт меню и рецептур"}</h2>
          <p className="demo-muted mt-2">
            {" Добавьте меню, рецептуры или счета. CSV, XLSX, XLS, PDF, TXT и фото · до 3 файлов / 12 МБ. Блюда и ингредиенты можно вводить вручную. "}</p>
          <button
            type="button"
            className="demo-button mt-3"
            onClick={() => setFeature("Импорт меню и рецептур")}
          >
            {" Загрузить документы "}</button>
        </section>

        <section className="demo-card mt-6">
          <div className="demo-section-head">
            <h2>{"Ингредиенты со склада"}</h2>
            <Link href="/demo/inventory" className="demo-button">
              {" Добавить и изменить товары склада "}</Link>
          </div>
          <p className="demo-muted">
            {" Цены базовой единицы рассчитываются по цене и размеру упаковки. Изменения пересчитывают рецептуры. "}</p>
          {ingredients.length ? (
            ingredients.map(i => (
              <div key={i.id} className="flex justify-between gap-3 border-t py-3 mt-3">
                <strong>{i.name}</strong>
                <span>
                  {money(i.price)} / {unitShort(i.unit, "ru")}
                </span>
              </div>
            ))
          ) : (
            <p className="demo-empty">{"Добавьте первый товар на склад, и он появится здесь и в редакторе рецептуры."}</p>
          )}
        </section>

        <DemoFooter />

        <button
          type="button"
          className="demo-button workspace-mobile-fab"
          onClick={() => setFeature("Добавление позиций меню")}
        >
          <Plus size={18} /> {" Добавить позицию "}</button>

        {selectedRecipe && (
          <RecipeDrawer
            dish={selectedRecipe}
            ingredients={ingredients}
            busy={false}
            onClose={() => setRecipeId(null)}
            onEdit={() => {
              setRecipeId(null);
              setFeature("Редактирование рецептур");
            }}
          />
        )}
      </div>
      {feature && <SubscribeDialog feature={feature} onClose={() => setFeature(null)} />}
    </main>
  );
}
