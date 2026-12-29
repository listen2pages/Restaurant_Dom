'use client';
import { useRegionalSettings } from '@/i18n/useRegionalSettings';
import { unitShort } from '@/i18n/units';
import { formatMoney, getCurrency } from '@/utils/global-settings';

import Link from "@/i18n/navigation";
import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { kitchenSummary, type Dish, type Ingredient } from '@/utils/kitchen/math';
import { DishCard } from "@/app/en/home/kitchen/KitchenClient";
import RecipeDrawer from "@/app/en/home/kitchen/RecipeDrawer";
import { DemoFooter, SubscribeDialog } from "@/localized/en/components/demo/DemoExperience";

const money = (n: number | null) => (n === null ? "No data" : formatMoney(n, getCurrency(), "en-GB"));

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
  const groups = view === 'list' ? ["All items"] : [...new Set(filtered.map(i => i.category))];

  return (
    <main className="demo-shell demo-kitchen demo-has-floating">
      <div className="demo-container pb-24">
        <h1 className="sr-only">{"Restaurant menu management software"}</h1>
        <div className="demo-mobile-first">
          <section className="demo-kpis demo-kitchen-stats" aria-label="Menu summary">
            <div className="demo-kpi">
              <span>{"Item count"}</span>
              <strong>{summary.count}</strong>
              <button
                type="button"
                className="demo-button mt-3"
                onClick={() => setFeature("Adding menu items")}
              >
                <Plus size={16} /> {" Add new item "}</button>
            </div>
            <div className="demo-kpi">
              <span>{"Average selling price"}</span>
              <strong>{money(summary.avgPrice)}</strong>
              <small>{"Per menu item"}</small>
            </div>
            <div className="demo-kpi">
              <span>{"Average portion cost"}</span>
              <strong>{money(summary.avgCost)}</strong>
              <small>{"Ingredients for one portion"}</small>
            </div>
            <div className="demo-kpi">
              <span>{"Average gross margin"}</span>
              <strong>{summary.avgMargin === null ? "No data" : summary.avgMargin.toFixed(1) + '%'}</strong>
              <small>{"Preparation: "}{summary.avgPrep === null ? "No data" : summary.avgPrep.toFixed(0) + ' ' + 'min'}</small>
            </div>
          </section>

          <section id="kitchen-menu" className="demo-kitchen-cards mt-6">
            <div className="flex flex-wrap gap-3 mb-4">
              <label className="flex items-center gap-2">
                <Search size={18} />
                <input
                  className="demo-input min-w-0 w-full"
                  aria-label="Search dish or category"
                  placeholder="Search dish or category"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                />
              </label>
              <button
                type="button"
                className="demo-button demo-button-secondary"
                onClick={() => setView(view === 'list' ? 'category' : 'list')}
              >
                {view === 'list' ? "Group by category" : "Show list"}
              </button>
            </div>

            {!filtered.length && (
              <p className="demo-empty" role="status">
                {" No matching dishes. Try another name or category. "}</p>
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
                        onEdit={() => setFeature("Editing dishes and recipes")}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </section>
        </div>

        <section className="demo-card mt-5">
          <h2 className="text-xl font-bold">{"Menu and recipe import"}</h2>
          <p className="demo-muted mt-2">
            {" Add menus, recipes or invoices. CSV, XLSX, XLS, PDF, TXT and photos · up to 3 files / 12 MB. You can also enter dishes and ingredients manually. "}</p>
          <button
            type="button"
            className="demo-button mt-3"
            onClick={() => setFeature("Menu and recipe import")}
          >
            {" Upload documents "}</button>
        </section>

        <section className="demo-card mt-6">
          <div className="demo-section-head">
            <h2>{"Inventory ingredients"}</h2>
            <Link href="/demo/inventory" className="demo-button">
              {" Add and edit inventory products "}</Link>
          </div>
          <p className="demo-muted">
            {" Base unit prices are calculated from pack price and size. Changes recalculate recipes. "}</p>
          {ingredients.length ? (
            ingredients.map(i => (
              <div key={i.id} className="flex justify-between gap-3 border-t py-3 mt-3">
                <strong>{i.name}</strong>
                <span>
                  {money(i.price)} / {unitShort(i.unit, "en")}
                </span>
              </div>
            ))
          ) : (
            <p className="demo-empty">{"Add your first inventory product to see it here and in the recipe editor."}</p>
          )}
        </section>

        <DemoFooter />

        <button
          type="button"
          className="demo-button workspace-mobile-fab"
          onClick={() => setFeature("Adding menu items")}
        >
          <Plus size={18} /> {" Add item "}</button>

        {selectedRecipe && (
          <RecipeDrawer
            dish={selectedRecipe}
            ingredients={ingredients}
            busy={false}
            onClose={() => setRecipeId(null)}
            onEdit={() => {
              setRecipeId(null);
              setFeature("Editing recipes");
            }}
          />
        )}
      </div>
      {feature && <SubscribeDialog feature={feature} onClose={() => setFeature(null)} />}
    </main>
  );
}
