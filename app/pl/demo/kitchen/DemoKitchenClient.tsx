'use client';
import { useRegionalSettings } from '@/i18n/useRegionalSettings';
import { unitShort } from '@/i18n/units';
import { formatMoney, getCurrency } from '@/utils/global-settings';

import Link from "@/i18n/navigation";
import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { kitchenSummary, type Dish, type Ingredient } from '@/utils/kitchen/math';
import { DishCard } from "@/app/pl/home/kitchen/KitchenClient";
import RecipeDrawer from "@/app/pl/home/kitchen/RecipeDrawer";
import { DemoFooter, SubscribeDialog } from "@/localized/pl/components/demo/DemoExperience";

const money = (n: number | null) => (n === null ? 'Brak danych' : formatMoney(n, getCurrency(), 'pl-PL'));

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
  const groups = view === 'list' ? ['Wszystkie pozycje'] : [...new Set(filtered.map(i => i.category))];

  return (
    <main className="demo-shell demo-kitchen demo-has-floating">
      <div className="demo-container pb-24">
        <h1 className="sr-only">{"Oprogramowanie do zarządzania menu restauracji"}</h1>
        <div className="demo-mobile-first">
          <section className="demo-kpis demo-kitchen-stats" aria-label="Podsumowanie menu">
            <div className="demo-kpi">
              <span>{"Liczba pozycji"}</span>
              <strong>{summary.count}</strong>
              <button
                type="button"
                className="demo-button mt-3"
                onClick={() => setFeature('Dodawanie pozycji menu')}
              >
                <Plus size={16} /> {" Dodaj nową pozycję "}</button>
            </div>
            <div className="demo-kpi">
              <span>{"Średnia cena sprzedaży"}</span>
              <strong>{money(summary.avgPrice)}</strong>
              <small>{"Na pozycję menu"}</small>
            </div>
            <div className="demo-kpi">
              <span>{"Średni koszt porcji"}</span>
              <strong>{money(summary.avgCost)}</strong>
              <small>{"Składniki jednej porcji"}</small>
            </div>
            <div className="demo-kpi">
              <span>{"Średnia marża brutto"}</span>
              <strong>{summary.avgMargin === null ? 'Brak danych' : summary.avgMargin.toFixed(1) + '%'}</strong>
              <small>{"Przygotowanie: "}{summary.avgPrep === null ? 'Brak danych' : summary.avgPrep.toFixed(0) + ' ' + 'min'}</small>
            </div>
          </section>

          <section id="kitchen-menu" className="demo-kitchen-cards mt-6">
            <div className="flex flex-wrap gap-3 mb-4">
              <label className="flex items-center gap-2">
                <Search size={18} />
                <input
                  className="demo-input min-w-0 w-full"
                  aria-label="Szukaj dania lub kategorii"
                  placeholder="Szukaj dania lub kategorii"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                />
              </label>
              <button
                type="button"
                className="demo-button demo-button-secondary"
                onClick={() => setView(view === 'list' ? 'category' : 'list')}
              >
                {view === 'list' ? 'Grupuj według kategorii' : 'Pokaż listę'}
              </button>
            </div>

            {!filtered.length && (
              <p className="demo-empty" role="status">
                {" Brak pasujących dań. Spróbuj innej nazwy lub kategorii. "}</p>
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
                        onEdit={() => setFeature('Edycja dań i receptur')}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </section>
        </div>

        <section className="demo-card mt-5">
          <h2 className="text-xl font-bold">{"Import menu i receptur"}</h2>
          <p className="demo-muted mt-2">
            {" Dodaj menu, receptury lub faktury. CSV, XLSX, XLS, PDF, TXT i zdjęcia · do 3 plików / 12 MB. Możesz też wprowadzić dania i składniki ręcznie. "}</p>
          <button
            type="button"
            className="demo-button mt-3"
            onClick={() => setFeature('Import menu i receptur')}
          >
            {" Prześlij dokumenty "}</button>
        </section>

        <section className="demo-card mt-6">
          <div className="demo-section-head">
            <h2>{"Składniki z magazynu"}</h2>
            <Link href="/demo/inventory" className="demo-button">
              {" Dodaj i edytuj produkty w magazynie "}</Link>
          </div>
          <p className="demo-muted">
            {" Ceny za jednostkę bazową są obliczane z ceny i wielkości opakowania. Ich zmiana przelicza receptury. "}</p>
          {ingredients.length ? (
            ingredients.map(i => (
              <div key={i.id} className="flex justify-between gap-3 border-t py-3 mt-3">
                <strong>{i.name}</strong>
                <span>
                  {money(i.price)} / {unitShort(i.unit, 'pl')}
                </span>
              </div>
            ))
          ) : (
            <p className="demo-empty">{"Dodaj pierwszy produkt w magazynie, a pojawi się tutaj i w edytorze receptury."}</p>
          )}
        </section>

        <DemoFooter />

        <button
          type="button"
          className="demo-button workspace-mobile-fab"
          onClick={() => setFeature('Dodawanie pozycji menu')}
        >
          <Plus size={18} /> {" Dodaj pozycję "}</button>

        {selectedRecipe && (
          <RecipeDrawer
            dish={selectedRecipe}
            ingredients={ingredients}
            busy={false}
            onClose={() => setRecipeId(null)}
            onEdit={() => {
              setRecipeId(null);
              setFeature('Edycja receptur');
            }}
          />
        )}
      </div>
      {feature && <SubscribeDialog feature={feature} onClose={() => setFeature(null)} />}
    </main>
  );
}
