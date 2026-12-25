'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { downloadCsv, fmtCurrency, fmtPercent, KpiTile, NumberField, ToolShell } from './ToolShell';

/* ── 1. Recipe Cost Calculator ─────────────────────────────────────────────── */
type IngredientRow = {
  id: number;
  name: string;
  packPrice: number;
  packQty: number;
  unit: string;
  recipeQty: number;
  yieldPct: number;
};

const DEFAULT_INGREDIENTS: IngredientRow[] = [
  { id: 1, name: 'Chicken Breast (boneless)', packPrice: 42, packQty: 160, unit: 'oz', recipeQty: 7, yieldPct: 85 },
  { id: 2, name: 'Brioche Bun', packPrice: 18, packQty: 24, unit: 'each', recipeQty: 1, yieldPct: 100 },
  { id: 3, name: 'House Aioli & Pickles', packPrice: 16, packQty: 64, unit: 'oz', recipeQty: 1.5, yieldPct: 95 },
  { id: 4, name: 'Seasoned Fries (side)', packPrice: 36, packQty: 480, unit: 'oz', recipeQty: 6, yieldPct: 92 },
];

function RecipeCostCalculator() {
  const [dishName, setDishName] = useState('Crispy Chicken Sandwich');
  const [servings, setServings] = useState(1);
  const [qFactorPct, setQFactorPct] = useState(5);
  const [targetFoodCostPct, setTargetFoodCostPct] = useState(28);
  const [currentPrice, setCurrentPrice] = useState(16.5);
  const [rows, setRows] = useState<IngredientRow[]>(DEFAULT_INGREDIENTS);

  const calc = useMemo(() => {
    const detailed = rows.map(r => {
      const unitCost = r.packQty > 0 ? r.packPrice / r.packQty : 0;
      const effYield = Math.max(10, Math.min(100, r.yieldPct || 100)) / 100;
      const lineCost = (unitCost * r.recipeQty) / effYield;
      return { ...r, lineCost };
    });
    const subtotal = detailed.reduce((s, r) => s + r.lineCost, 0);
    const qCost = subtotal * (qFactorPct / 100);
    const totalBatch = subtotal + qCost;
    const perPortion = servings > 0 ? totalBatch / servings : totalBatch;
    const suggestedPrice = targetFoodCostPct > 0 ? perPortion / (targetFoodCostPct / 100) : 0;
    const actualFoodCostPct = currentPrice > 0 ? (perPortion / currentPrice) * 100 : 0;
    const grossProfit = currentPrice - perPortion;
    return { detailed, subtotal, qCost, perPortion, suggestedPrice, actualFoodCostPct, grossProfit };
  }, [rows, servings, qFactorPct, targetFoodCostPct, currentPrice]);

  function addRow() {
    setRows(prev => [
      ...prev,
      { id: Date.now(), name: 'New Ingredient', packPrice: 20, packQty: 64, unit: 'oz', recipeQty: 2, yieldPct: 100 },
    ]);
  }

  return (
    <ToolShell
      title="Recipe Cost & Menu Pricing Calculator"
      onReset={() => {
        setDishName('Crispy Chicken Sandwich');
        setServings(1);
        setQFactorPct(5);
        setTargetFoodCostPct(28);
        setCurrentPrice(16.5);
        setRows(DEFAULT_INGREDIENTS);
      }}
      onExportCsv={() =>
        downloadCsv(
          `recipe-cost-${dishName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
          ['Ingredient', 'Pack Price ($)', 'Pack Qty', 'Unit', 'Recipe Qty', 'Yield %', 'Line Cost ($)'],
          [
            ...calc.detailed.map(r => [r.name, r.packPrice, r.packQty, r.unit, r.recipeQty, r.yieldPct, r.lineCost.toFixed(2)]),
            ['Q-Factor (oil/spices/garnish)', '', '', '', `${qFactorPct}%`, '', calc.qCost.toFixed(2)],
            ['Total Per Portion', '', '', '', '', '', calc.perPortion.toFixed(2)],
            ['Suggested Menu Price', '', '', '', '', '', calc.suggestedPrice.toFixed(2)],
          ],
        )
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 mb-6">
        <label className="block sm:col-span-2 lg:col-span-1">
          <span className="block text-xs font-bold text-[#3f2716] mb-1.5">Dish Name</span>
          <input
            type="text"
            value={dishName}
            onChange={e => setDishName(e.target.value)}
            className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-sm font-semibold text-[#3f2716] outline-none focus:border-[#19613e]"
          />
        </label>
        <NumberField label="Servings Yielded" value={servings} onChange={setServings} min={1} />
        <NumberField label="Q-Factor (Salt/Oil)" value={qFactorPct} onChange={setQFactorPct} suffix="%" step={0.5} />
        <NumberField label="Target Food Cost" value={targetFoodCostPct} onChange={setTargetFoodCostPct} suffix="%" />
        <NumberField label="Your Menu Price" value={currentPrice} onChange={setCurrentPrice} prefix="$" step={0.25} />
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#e4ddd1] mb-4">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#f7f2e8] text-[#5c3a21] uppercase tracking-wider">
            <tr>
              <th className="px-3 py-2.5">Ingredient</th>
              <th className="px-3 py-2.5">Pack ($)</th>
              <th className="px-3 py-2.5">Pack Size</th>
              <th className="px-3 py-2.5">Unit</th>
              <th className="px-3 py-2.5">Recipe Qty</th>
              <th className="px-3 py-2.5">Yield %</th>
              <th className="px-3 py-2.5 text-right">Cost</th>
              <th className="px-2 py-2.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#efe8dc] bg-white">
            {calc.detailed.map(r => (
              <tr key={r.id}>
                <td className="p-2">
                  <input
                    value={r.name}
                    onChange={e => setRows(p => p.map(x => (x.id === r.id ? { ...x, name: e.target.value } : x)))}
                    className="w-full min-w-[140px] rounded border border-transparent px-2 py-1 text-xs font-medium text-[#3f2716] hover:border-[#d7cfc0] focus:border-[#19613e] focus:outline-none"
                  />
                </td>
                <td className="p-2">
                  <input
                    type="number"
                    step="0.1"
                    value={r.packPrice}
                    onChange={e => setRows(p => p.map(x => (x.id === r.id ? { ...x, packPrice: parseFloat(e.target.value) || 0 } : x)))}
                    className="w-20 rounded border border-[#e4ddd1] px-2 py-1 text-xs font-semibold"
                  />
                </td>
                <td className="p-2">
                  <input
                    type="number"
                    step="0.5"
                    value={r.packQty}
                    onChange={e => setRows(p => p.map(x => (x.id === r.id ? { ...x, packQty: parseFloat(e.target.value) || 0 } : x)))}
                    className="w-20 rounded border border-[#e4ddd1] px-2 py-1 text-xs font-semibold"
                  />
                </td>
                <td className="p-2">
                  <select
                    value={r.unit}
                    onChange={e => setRows(p => p.map(x => (x.id === r.id ? { ...x, unit: e.target.value } : x)))}
                    className="rounded border border-[#e4ddd1] bg-white px-2 py-1 text-xs"
                  >
                    {['oz', 'g', 'lb', 'kg', 'ml', 'L', 'each', 'cup'].map(u => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </td>
                <td className="p-2">
                  <input
                    type="number"
                    step="0.1"
                    value={r.recipeQty}
                    onChange={e => setRows(p => p.map(x => (x.id === r.id ? { ...x, recipeQty: parseFloat(e.target.value) || 0 } : x)))}
                    className="w-20 rounded border border-[#e4ddd1] px-2 py-1 text-xs font-semibold"
                  />
                </td>
                <td className="p-2">
                  <input
                    type="number"
                    min={10}
                    max={100}
                    value={r.yieldPct}
                    onChange={e => setRows(p => p.map(x => (x.id === r.id ? { ...x, yieldPct: parseFloat(e.target.value) || 100 } : x)))}
                    className="w-16 rounded border border-[#e4ddd1] px-2 py-1 text-xs font-semibold"
                  />
                </td>
                <td className="px-3 py-2 text-right font-bold text-[#3f2716]">{fmtCurrency(r.lineCost)}</td>
                <td className="px-2 py-2">
                  <button
                    type="button"
                    aria-label="Remove ingredient"
                    onClick={() => setRows(p => p.filter(x => x.id !== r.id))}
                    className="rounded p-1 text-[#756b60] hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button
        type="button"
        onClick={addRow}
        className="mb-6 inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[#19613e] px-3.5 py-2 text-xs font-bold text-[#19613e] transition hover:bg-[#19613e]/5"
      >
        <Plus className="h-4 w-4" /> Add Ingredient
      </button>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiTile label="Portion Plate Cost" value={fmtCurrency(calc.perPortion)} sub={`Includes ${fmtCurrency(calc.qCost)} Q-Factor`} />
        <KpiTile
          label="Actual Food Cost %"
          value={fmtPercent(calc.actualFoodCostPct)}
          sub={`Target: ${targetFoodCostPct}%`}
          tone={calc.actualFoodCostPct <= targetFoodCostPct ? 'good' : calc.actualFoodCostPct <= targetFoodCostPct + 5 ? 'warn' : 'bad'}
        />
        <KpiTile label="Suggested Menu Price" value={fmtCurrency(calc.suggestedPrice)} sub={`At ${targetFoodCostPct}% target food cost`} tone="good" />
        <KpiTile label="Gross Profit / Plate" value={fmtCurrency(calc.grossProfit)} sub={`Contribution margin at ${fmtCurrency(currentPrice)}`} />
      </div>
    </ToolShell>
  );
}

/* ── 2. Menu Engineering Matrix ────────────────────────────────────────────── */
type MenuItemRow = { id: number; name: string; cost: number; price: number; sold: number };

const DEFAULT_MENU_ITEMS: MenuItemRow[] = [
  { id: 1, name: 'Truffle Mushroom Pasta', cost: 4.1, price: 22, sold: 140 },
  { id: 2, name: 'Classic Cheeseburger', cost: 4.8, price: 16, sold: 210 },
  { id: 3, name: 'Pan-Seared Salmon', cost: 8.2, price: 29, sold: 55 },
  { id: 4, name: 'Quinoa Power Bowl', cost: 5.5, price: 15, sold: 35 },
  { id: 5, name: 'Ribeye Steak 12oz', cost: 13.5, price: 39, sold: 95 },
  { id: 6, name: 'Caesar Salad', cost: 2.3, price: 13, sold: 160 },
];

function MenuEngineeringMatrixTool() {
  const [items, setItems] = useState<MenuItemRow[]>(DEFAULT_MENU_ITEMS);

  const analysis = useMemo(() => {
    const totalSold = items.reduce((s, i) => s + i.sold, 0);
    const totalMargin = items.reduce((s, i) => s + (i.price - i.cost) * i.sold, 0);
    const avgMargin = totalSold > 0 ? totalMargin / totalSold : 0;
    // Kasavana & Smith 70% popularity rule
    const popThreshold = items.length > 0 ? (100 / items.length) * 0.7 : 0;

    const rows = items.map(i => {
      const cm = i.price - i.cost;
      const mixPct = totalSold > 0 ? (i.sold / totalSold) * 100 : 0;
      const highProfit = cm >= avgMargin;
      const highPop = mixPct >= popThreshold;
      const category =
        highProfit && highPop
          ? 'Star'
          : !highProfit && highPop
            ? 'Plowhorse'
            : highProfit && !highPop
              ? 'Puzzle'
              : 'Dog';
      const action =
        category === 'Star'
          ? 'Highlight in menu boxes & keep recipe spec strict'
          : category === 'Plowhorse'
            ? 'Raise price $1-$2, trim portion slightly, or pair with high-margin sides'
            : category === 'Puzzle'
              ? 'Rewrite description, train servers to upsell, move to eye-level hotspot'
              : 'Re-engineer cost, repurpose ingredients, or remove from menu';
      return { ...i, cm, mixPct, totalProfit: cm * i.sold, category, action };
    });

    return { rows, totalSold, totalMargin, avgMargin, popThreshold };
  }, [items]);

  const badgeColor = (cat: string) =>
    cat === 'Star'
      ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
      : cat === 'Plowhorse'
        ? 'bg-amber-100 text-amber-900 border-amber-300'
        : cat === 'Puzzle'
          ? 'bg-indigo-100 text-indigo-900 border-indigo-300'
          : 'bg-red-100 text-red-900 border-red-300';

  return (
    <ToolShell
      title="Menu Engineering Matrix (Stars, Plowhorses, Puzzles & Dogs)"
      onReset={() => setItems(DEFAULT_MENU_ITEMS)}
      onExportCsv={() =>
        downloadCsv(
          'menu-engineering-matrix',
          ['Dish', 'Food Cost ($)', 'Menu Price ($)', 'Margin ($)', 'Units Sold', 'Mix %', 'Category', 'Recommended Action'],
          analysis.rows.map(r => [r.name, r.cost, r.price, r.cm.toFixed(2), r.sold, r.mixPct.toFixed(1), r.category, r.action]),
        )
      }
    >
      <div className="grid gap-3 sm:grid-cols-3 mb-5">
        <KpiTile label="Weighted Avg Margin" value={fmtCurrency(analysis.avgMargin)} sub="Profitability cutoff line" />
        <KpiTile label="Popularity Cutoff (70% Rule)" value={fmtPercent(analysis.popThreshold)} sub={`Across ${items.length} menu items`} />
        <KpiTile label="Total Category Profit" value={fmtCurrency(analysis.totalMargin, 0)} sub={`${analysis.totalSold} total plates sold`} tone="good" />
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#e4ddd1] mb-4">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#f7f2e8] text-[#5c3a21] uppercase tracking-wider">
            <tr>
              <th className="px-3 py-2.5">Menu Item</th>
              <th className="px-3 py-2.5">Cost ($)</th>
              <th className="px-3 py-2.5">Price ($)</th>
              <th className="px-3 py-2.5">Units Sold</th>
              <th className="px-3 py-2.5">Margin</th>
              <th className="px-3 py-2.5">Mix %</th>
              <th className="px-3 py-2.5">Quadrant</th>
              <th className="px-3 py-2.5">Action</th>
              <th className="px-2 py-2.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#efe8dc] bg-white">
            {analysis.rows.map(r => (
              <tr key={r.id}>
                <td className="p-2">
                  <input
                    value={r.name}
                    onChange={e => setItems(p => p.map(x => (x.id === r.id ? { ...x, name: e.target.value } : x)))}
                    className="w-full min-w-[140px] rounded border border-transparent px-2 py-1 font-medium text-[#3f2716] hover:border-[#d7cfc0] focus:border-[#19613e] focus:outline-none"
                  />
                </td>
                <td className="p-2">
                  <input
                    type="number"
                    step="0.1"
                    value={r.cost}
                    onChange={e => setItems(p => p.map(x => (x.id === r.id ? { ...x, cost: parseFloat(e.target.value) || 0 } : x)))}
                    className="w-16 rounded border border-[#e4ddd1] px-2 py-1 font-semibold"
                  />
                </td>
                <td className="p-2">
                  <input
                    type="number"
                    step="0.5"
                    value={r.price}
                    onChange={e => setItems(p => p.map(x => (x.id === r.id ? { ...x, price: parseFloat(e.target.value) || 0 } : x)))}
                    className="w-16 rounded border border-[#e4ddd1] px-2 py-1 font-semibold"
                  />
                </td>
                <td className="p-2">
                  <input
                    type="number"
                    value={r.sold}
                    onChange={e => setItems(p => p.map(x => (x.id === r.id ? { ...x, sold: parseInt(e.target.value, 10) || 0 } : x)))}
                    className="w-16 rounded border border-[#e4ddd1] px-2 py-1 font-semibold"
                  />
                </td>
                <td className="px-3 py-2 font-bold text-[#3f2716]">{fmtCurrency(r.cm)}</td>
                <td className="px-3 py-2 text-[#756b60]">{fmtPercent(r.mixPct)}</td>
                <td className="px-3 py-2">
                  <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badgeColor(r.category)}`}>
                    {r.category}
                  </span>
                </td>
                <td className="px-3 py-2 text-[#5c3a21] max-w-[220px]">{r.action}</td>
                <td className="px-2 py-2">
                  <button
                    type="button"
                    aria-label="Remove menu item"
                    onClick={() => setItems(p => p.filter(x => x.id !== r.id))}
                    className="rounded p-1 text-[#756b60] hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button
        type="button"
        onClick={() => setItems(p => [...p, { id: Date.now(), name: 'New Dish', cost: 4.5, price: 18, sold: 80 }])}
        className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[#19613e] px-3.5 py-2 text-xs font-bold text-[#19613e] transition hover:bg-[#19613e]/5"
      >
        <Plus className="h-4 w-4" /> Add Menu Item
      </button>
    </ToolShell>
  );
}

/* ── 3. Restaurant Startup Cost Calculator ─────────────────────────────────── */
const STARTUP_PRESETS: Record<string, { sqft: number; buildoutPsf: number; equipment: number; leaseDeposit: number; licenses: number; initialInventory: number; marketing: number; workingCapital: number }> = {
  'Fast Casual (2,000 sq ft)': { sqft: 2000, buildoutPsf: 150, equipment: 95000, leaseDeposit: 18000, licenses: 8500, initialInventory: 12000, marketing: 10000, workingCapital: 45000 },
  'Full-Service Bistro (3,200 sq ft)': { sqft: 3200, buildoutPsf: 210, equipment: 165000, leaseDeposit: 30000, licenses: 25000, initialInventory: 20000, marketing: 15000, workingCapital: 85000 },
  'Coffee Shop / Bakery (1,400 sq ft)': { sqft: 1400, buildoutPsf: 135, equipment: 68000, leaseDeposit: 12000, licenses: 5500, initialInventory: 7500, marketing: 7000, workingCapital: 30000 },
  'Food Truck (Custom Build)': { sqft: 180, buildoutPsf: 450, equipment: 35000, leaseDeposit: 3000, licenses: 4500, initialInventory: 3500, marketing: 4500, workingCapital: 18000 },
  'Ghost / Cloud Kitchen': { sqft: 400, buildoutPsf: 60, equipment: 32000, leaseDeposit: 7500, licenses: 4000, initialInventory: 5500, marketing: 8000, workingCapital: 22000 },
};

function StartupCostCalculator() {
  const [preset, setPreset] = useState('Fast Casual (2,000 sq ft)');
  const [sqft, setSqft] = useState(2000);
  const [buildoutPsf, setBuildoutPsf] = useState(150);
  const [equipment, setEquipment] = useState(95000);
  const [leaseDeposit, setLeaseDeposit] = useState(18000);
  const [licenses, setLicenses] = useState(8500);
  const [initialInventory, setInitialInventory] = useState(12000);
  const [marketing, setMarketing] = useState(10000);
  const [workingCapital, setWorkingCapital] = useState(45000);
  const [contingencyPct, setContingencyPct] = useState(15);

  function applyPreset(name: string) {
    setPreset(name);
    const p = STARTUP_PRESETS[name];
    if (!p) return;
    setSqft(p.sqft);
    setBuildoutPsf(p.buildoutPsf);
    setEquipment(p.equipment);
    setLeaseDeposit(p.leaseDeposit);
    setLicenses(p.licenses);
    setInitialInventory(p.initialInventory);
    setMarketing(p.marketing);
    setWorkingCapital(p.workingCapital);
  }

  const buildoutTotal = sqft * buildoutPsf;
  const subtotal = buildoutTotal + equipment + leaseDeposit + licenses + initialInventory + marketing + workingCapital;
  const contingency = subtotal * (contingencyPct / 100);
  const grandTotal = subtotal + contingency;

  return (
    <ToolShell
      title="Restaurant Startup Cost Estimator"
      onReset={() => applyPreset('Fast Casual (2,000 sq ft)')}
      onExportCsv={() =>
        downloadCsv(
          'restaurant-startup-budget',
          ['Category', 'Estimated Cost ($)'],
          [
            ['Buildout & Construction', buildoutTotal],
            ['Commercial Kitchen Equipment & POS', equipment],
            ['Lease Deposit & Legal Fees', leaseDeposit],
            ['Permits, Licenses & Liquor', licenses],
            ['Opening Food, Beverage & Smallwares', initialInventory],
            ['Pre-Opening Branding & Marketing', marketing],
            ['Working Capital Reserve (3-6 mo)', workingCapital],
            [`Contingency Buffer (${contingencyPct}%)`, Math.round(contingency)],
            ['TOTAL CAPITAL REQUIRED', Math.round(grandTotal)],
          ],
        )
      }
    >
      <div className="mb-5 flex flex-wrap gap-2">
        {Object.keys(STARTUP_PRESETS).map(name => (
          <button
            key={name}
            type="button"
            onClick={() => applyPreset(name)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              preset === name
                ? 'bg-[#19613e] text-white'
                : 'border border-[#d7cfc0] bg-white text-[#3f2716] hover:border-[#19613e]'
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-6">
        <NumberField label="Space Size" value={sqft} onChange={setSqft} suffix="sq ft" step={100} />
        <NumberField label="Buildout Cost / Sq Ft" value={buildoutPsf} onChange={setBuildoutPsf} prefix="$" step={10} helper={`Buildout subtotal: ${fmtCurrency(buildoutTotal, 0)}`} />
        <NumberField label="Kitchen Equipment, Furniture & POS" value={equipment} onChange={setEquipment} prefix="$" step={2500} />
        <NumberField label="Lease Deposit, Architect & Legal" value={leaseDeposit} onChange={setLeaseDeposit} prefix="$" step={1000} />
        <NumberField label="Permits, Health & Liquor License" value={licenses} onChange={setLicenses} prefix="$" step={500} />
        <NumberField label="Opening Inventory & Smallwares" value={initialInventory} onChange={setInitialInventory} prefix="$" step={500} />
        <NumberField label="Branding, Signage & Launch Marketing" value={marketing} onChange={setMarketing} prefix="$" step={500} />
        <NumberField label="Working Capital Reserve (3–6 mo)" value={workingCapital} onChange={setWorkingCapital} prefix="$" step={2500} />
        <NumberField label="Contingency Buffer" value={contingencyPct} onChange={setContingencyPct} suffix="%" helper={`Adds ${fmtCurrency(contingency, 0)} safety net`} />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <KpiTile label="Hard + Soft Costs Subtotal" value={fmtCurrency(subtotal, 0)} sub={`${fmtCurrency(sqft > 0 ? subtotal / sqft : 0, 0)} / sq ft`} />
        <KpiTile label={`Contingency Reserve (${contingencyPct}%)`} value={fmtCurrency(contingency, 0)} sub="Covers permit/buildout overruns" tone="warn" />
        <KpiTile label="Total Startup Capital Needed" value={fmtCurrency(grandTotal, 0)} sub="Recommended funding target" tone="good" />
      </div>
    </ToolShell>
  );
}

/* ── 4. Restaurant Break-Even Calculator ───────────────────────────────────── */
function BreakEvenCalculator() {
  const [fixedMonthly, setFixedMonthly] = useState(32000);
  const [variablePct, setVariablePct] = useState(58);
  const [avgCheck, setAvgCheck] = useState(28);
  const [openDaysPerMonth, setOpenDaysPerMonth] = useState(26);
  const [startupInvestment, setStartupInvestment] = useState(350000);
  const [projectedMonthlySales, setProjectedMonthlySales] = useState(95000);

  const cmRatio = Math.max(0.05, (100 - variablePct) / 100);
  const breakEvenMonthly = fixedMonthly / cmRatio;
  const breakEvenDaily = openDaysPerMonth > 0 ? breakEvenMonthly / openDaysPerMonth : 0;
  const coversPerDay = avgCheck > 0 ? breakEvenDaily / avgCheck : 0;
  const projectedMonthlyProfit = projectedMonthlySales * cmRatio - fixedMonthly;
  const paybackMonths = projectedMonthlyProfit > 0 ? startupInvestment / projectedMonthlyProfit : 0;

  return (
    <ToolShell
      title="Restaurant Break-Even & Payback Calculator"
      onReset={() => {
        setFixedMonthly(32000);
        setVariablePct(58);
        setAvgCheck(28);
        setOpenDaysPerMonth(26);
        setStartupInvestment(350000);
        setProjectedMonthlySales(95000);
      }}
      onExportCsv={() =>
        downloadCsv(
          'restaurant-break-even',
          ['Metric', 'Value'],
          [
            ['Monthly Fixed Costs', fmtCurrency(fixedMonthly, 0)],
            ['Variable Cost %', fmtPercent(variablePct)],
            ['Contribution Margin %', fmtPercent(cmRatio * 100)],
            ['Monthly Break-Even Sales', fmtCurrency(breakEvenMonthly, 0)],
            ['Daily Break-Even Sales', fmtCurrency(breakEvenDaily, 0)],
            ['Daily Covers Required', Math.ceil(coversPerDay)],
            ['Estimated Monthly Profit at Projected Sales', fmtCurrency(projectedMonthlyProfit, 0)],
            ['Payback Period (Months)', paybackMonths > 0 ? paybackMonths.toFixed(1) : 'N/A'],
          ],
        )
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-6">
        <NumberField label="Fixed Monthly Costs" value={fixedMonthly} onChange={setFixedMonthly} prefix="$" step={500} helper="Rent, salaries, insurance, loan, software" />
        <NumberField label="Variable Cost % of Sales" value={variablePct} onChange={setVariablePct} suffix="%" helper="Food/bev COGS + hourly labor + card fees" />
        <NumberField label="Average Guest Check" value={avgCheck} onChange={setAvgCheck} prefix="$" step={1} />
        <NumberField label="Open Days / Month" value={openDaysPerMonth} onChange={setOpenDaysPerMonth} min={1} max={31} />
        <NumberField label="Total Startup Investment" value={startupInvestment} onChange={setStartupInvestment} prefix="$" step={10000} />
        <NumberField label="Projected Monthly Sales" value={projectedMonthlySales} onChange={setProjectedMonthlySales} prefix="$" step={2500} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiTile label="Monthly Break-Even Sales" value={fmtCurrency(breakEvenMonthly, 0)} sub={`Contribution margin: ${fmtPercent(cmRatio * 100)}`} />
        <KpiTile label="Daily Break-Even Sales" value={fmtCurrency(breakEvenDaily, 0)} sub={`${Math.ceil(coversPerDay)} covers / day at ${fmtCurrency(avgCheck, 0)} avg`} />
        <KpiTile
          label="Projected Monthly Net"
          value={fmtCurrency(projectedMonthlyProfit, 0)}
          sub={projectedMonthlyProfit >= 0 ? `${fmtPercent((projectedMonthlyProfit / Math.max(1, projectedMonthlySales)) * 100)} net margin` : 'Below break-even'}
          tone={projectedMonthlyProfit > 0 ? 'good' : 'bad'}
        />
        <KpiTile
          label="Est. Payback Period"
          value={paybackMonths > 0 ? `${paybackMonths.toFixed(1)} mo` : 'Not profitable'}
          sub={paybackMonths > 0 ? `${(paybackMonths / 12).toFixed(1)} years to recoup investment` : 'Raise sales or cut costs'}
          tone={paybackMonths > 0 && paybackMonths <= 36 ? 'good' : 'warn'}
        />
      </div>
    </ToolShell>
  );
}

/* ── 5. Restaurant Prime Cost Calculator ───────────────────────────────────── */
function PrimeCostCalculator() {
  const [weeklySales, setWeeklySales] = useState(24000);
  const [foodCogs, setFoodCogs] = useState(5500);
  const [bevCogs, setBevCogs] = useState(1450);
  const [hourlyLabor, setHourlyLabor] = useState(5200);
  const [salariedLabor, setSalariedLabor] = useState(1650);
  const [payrollTaxBenefits, setPayrollTaxBenefits] = useState(1050);

  const totalCogs = foodCogs + bevCogs;
  const totalLabor = hourlyLabor + salariedLabor + payrollTaxBenefits;
  const primeDollars = totalCogs + totalLabor;
  const cogsPct = weeklySales > 0 ? (totalCogs / weeklySales) * 100 : 0;
  const laborPct = weeklySales > 0 ? (totalLabor / weeklySales) * 100 : 0;
  const primePct = weeklySales > 0 ? (primeDollars / weeklySales) * 100 : 0;
  const annualSavingsAt58 = Math.max(0, primeDollars - weeklySales * 0.58) * 52;

  return (
    <ToolShell
      title="Weekly Restaurant Prime Cost Calculator"
      onReset={() => {
        setWeeklySales(24000);
        setFoodCogs(5500);
        setBevCogs(1450);
        setHourlyLabor(5200);
        setSalariedLabor(1650);
        setPayrollTaxBenefits(1050);
      }}
      onExportCsv={() =>
        downloadCsv(
          'weekly-prime-cost',
          ['Line Item', 'Weekly ($)', '% of Sales'],
          [
            ['Total Net Sales', weeklySales, '100.0%'],
            ['Food COGS', foodCogs, fmtPercent((foodCogs / Math.max(1, weeklySales)) * 100)],
            ['Beverage COGS', bevCogs, fmtPercent((bevCogs / Math.max(1, weeklySales)) * 100)],
            ['Total COGS', totalCogs, fmtPercent(cogsPct)],
            ['Total Loaded Labor', totalLabor, fmtPercent(laborPct)],
            ['PRIME COST', primeDollars, fmtPercent(primePct)],
          ],
        )
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-6">
        <NumberField label="Weekly Net Sales (ex. tax/tips)" value={weeklySales} onChange={setWeeklySales} prefix="$" step={500} />
        <NumberField label="Weekly Food COGS" value={foodCogs} onChange={setFoodCogs} prefix="$" step={100} />
        <NumberField label="Weekly Beverage COGS" value={bevCogs} onChange={setBevCogs} prefix="$" step={50} />
        <NumberField label="Hourly Staff Wages" value={hourlyLabor} onChange={setHourlyLabor} prefix="$" step={100} />
        <NumberField label="Salaried Management (weekly)" value={salariedLabor} onChange={setSalariedLabor} prefix="$" step={50} />
        <NumberField label="Payroll Taxes, Benefits & WC" value={payrollTaxBenefits} onChange={setPayrollTaxBenefits} prefix="$" step={50} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiTile label="Total COGS %" value={fmtPercent(cogsPct)} sub={`${fmtCurrency(totalCogs, 0)} / wk (target 28–32%)`} tone={cogsPct <= 32 ? 'good' : 'warn'} />
        <KpiTile label="Loaded Labor %" value={fmtPercent(laborPct)} sub={`${fmtCurrency(totalLabor, 0)} / wk (target 25–30%)`} tone={laborPct <= 30 ? 'good' : 'warn'} />
        <KpiTile
          label="Prime Cost %"
          value={fmtPercent(primePct)}
          sub={primePct <= 60 ? 'Healthy (≤ 60% target)' : 'High — trim waste or scheduling'}
          tone={primePct <= 58 ? 'good' : primePct <= 62 ? 'warn' : 'bad'}
        />
        <KpiTile
          label="Savings Potential at 58%"
          value={fmtCurrency(annualSavingsAt58, 0)}
          sub="Extra annual profit if tuned to 58%"
          tone={annualSavingsAt58 === 0 ? 'good' : 'neutral'}
        />
      </div>
    </ToolShell>
  );
}

/* ── 6. Restaurant Seating Capacity Calculator ─────────────────────────────── */
const SQFT_PER_SEAT: Record<string, number> = {
  'Fine Dining (18–20 sq ft/seat)': 19,
  'Full-Service Casual (14–16 sq ft/seat)': 15,
  'Fast Casual / Cafe (12–14 sq ft/seat)': 13,
  'Bar / Lounge / High-Tops (11–13 sq ft/seat)': 12,
};

function SeatingCapacityCalculator() {
  const [totalSqft, setTotalSqft] = useState(2800);
  const [diningPct, setDiningPct] = useState(60);
  const [style, setStyle] = useState('Full-Service Casual (14–16 sq ft/seat)');
  const [twoTopShare, setTwoTopShare] = useState(40);

  const diningSqft = totalSqft * (diningPct / 100);
  const kitchenSqft = totalSqft - diningSqft;
  const perSeat = SQFT_PER_SEAT[style] || 15;
  const maxSeats = Math.floor(diningSqft / perSeat);
  const seatsInTwoTops = Math.round(maxSeats * (twoTopShare / 100));
  const twoTops = Math.floor(seatsInTwoTops / 2);
  const fourTops = Math.floor((maxSeats - twoTops * 2) / 4);
  const fireCodeLoad = Math.floor(diningSqft / 15) + Math.floor(kitchenSqft / 200);
  const restrooms = maxSeats <= 30 ? '1–2 Unisex ADA' : maxSeats <= 75 ? '2 Restrooms (1M / 1W, 1 WC each)' : '2 Multi-Stall Restrooms (2+ WC each)';

  return (
    <ToolShell
      title="Restaurant Seating Capacity & Table Mix Calculator"
      onReset={() => {
        setTotalSqft(2800);
        setDiningPct(60);
        setStyle('Full-Service Casual (14–16 sq ft/seat)');
        setTwoTopShare(40);
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <NumberField label="Total Restaurant Area" value={totalSqft} onChange={setTotalSqft} suffix="sq ft" step={100} />
        <NumberField label="Dining Room Share" value={diningPct} onChange={setDiningPct} suffix="%" min={30} max={75} helper={`BOH Kitchen/Storage: ${100 - diningPct}% (${Math.round(kitchenSqft)} sq ft)`} />
        <label className="block">
          <span className="block text-xs font-bold text-[#3f2716] mb-1.5">Dining Style</span>
          <select
            value={style}
            onChange={e => setStyle(e.target.value)}
            className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-sm font-semibold text-[#3f2716] outline-none focus:border-[#19613e]"
          >
            {Object.keys(SQFT_PER_SEAT).map(k => (
              <option key={k} value={k}>{k}</option>
            ))}
          </select>
        </label>
        <NumberField label="2-Top Table Share" value={twoTopShare} onChange={setTwoTopShare} suffix="%" min={0} max={100} helper="Rest allocated to 4-tops (combinable)" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiTile label="Recommended Seats" value={`${maxSeats} seats`} sub={`${Math.round(diningSqft)} sq ft dining @ ${perSeat} sq ft/seat`} tone="good" />
        <KpiTile label="Suggested Table Mix" value={`${twoTops} × 2-top · ${fourTops} × 4-top`} sub="Push 2-tops together for 6–8 tops" />
        <KpiTile label="Est. IBC Occupancy Load" value={`${fireCodeLoad} people`} sub="Dining (15 sf/p) + Kitchen (200 sf/p)" />
        <KpiTile label="Restroom Fixture Rule" value={restrooms} sub="Verify local IBC/IPC plumbing code" />
      </div>
    </ToolShell>
  );
}

/* ── 7. Restaurant Staffing Calculator ─────────────────────────────────────── */
function StaffingCalculator() {
  const [covers, setCovers] = useState(140);
  const [avgCheck, setAvgCheck] = useState(32);
  const [shiftHours, setShiftHours] = useState(6);
  const [serviceType, setServiceType] = useState<'full' | 'fast-casual' | 'fine'>('full');
  const [avgFohWage, setAvgFohWage] = useState(11);
  const [avgBohWage, setAvgBohWage] = useState(20);

  const serverRatio = serviceType === 'fine' ? 14 : serviceType === 'full' ? 22 : 45;
  const cookRatio = serviceType === 'fine' ? 25 : serviceType === 'full' ? 38 : 55;

  const servers = Math.max(1, Math.ceil(covers / serverRatio));
  const cooks = Math.max(1, Math.ceil(covers / cookRatio));
  const hostsBussers = serviceType === 'fast-casual' ? 1 : Math.max(1, Math.ceil(covers / 75));
  const dishwashers = Math.max(1, Math.ceil(covers / 120));
  const bartenders = serviceType === 'fast-casual' ? 0 : Math.max(1, Math.ceil(covers / 95));

  const fohCount = servers + hostsBussers + bartenders;
  const bohCount = cooks + dishwashers;
  const totalHours = (fohCount + bohCount) * shiftHours;
  const shiftSales = covers * avgCheck;
  const shiftLabor = (fohCount * avgFohWage + bohCount * avgBohWage) * shiftHours * 1.14; // +14% payroll taxes
  const laborPct = shiftSales > 0 ? (shiftLabor / shiftSales) * 100 : 0;
  const splh = totalHours > 0 ? shiftSales / totalHours : 0;

  return (
    <ToolShell
      title="Shift Staffing, Labor % & SPLH Calculator"
      onReset={() => {
        setCovers(140);
        setAvgCheck(32);
        setShiftHours(6);
        setServiceType('full');
        setAvgFohWage(11);
        setAvgBohWage(20);
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-6">
        <NumberField label="Expected Covers (Shift)" value={covers} onChange={setCovers} step={10} />
        <NumberField label="Average Check" value={avgCheck} onChange={setAvgCheck} prefix="$" />
        <NumberField label="Shift Length" value={shiftHours} onChange={setShiftHours} suffix="hrs" step={0.5} />
        <label className="block">
          <span className="block text-xs font-bold text-[#3f2716] mb-1.5">Service Style</span>
          <select
            value={serviceType}
            onChange={e => setServiceType(e.target.value as 'full' | 'fast-casual' | 'fine')}
            className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-sm font-semibold text-[#3f2716]"
          >
            <option value="full">Full-Service Casual</option>
            <option value="fast-casual">Fast Casual / Counter</option>
            <option value="fine">Fine Dining</option>
          </select>
        </label>
        <NumberField label="Avg FOH Hourly Rate" value={avgFohWage} onChange={setAvgFohWage} prefix="$" helper="Tipped/counter base wage" />
        <NumberField label="Avg BOH Hourly Rate" value={avgBohWage} onChange={setAvgBohWage} prefix="$" helper="Cooks & dishwashers" />
      </div>

      <div className="mb-5 grid gap-2 sm:grid-cols-5">
        {[
          ['Servers / Cashiers', servers],
          ['Hosts & Bussers', hostsBussers],
          ['Bartenders', bartenders],
          ['Line & Prep Cooks', cooks],
          ['Dishwashers', dishwashers],
        ].map(([role, qty]) => (
          <div key={String(role)} className="rounded-xl border border-[#e4ddd1] bg-[#faf7f2] p-3 text-center">
            <div className="text-[11px] font-bold text-[#756b60]">{role}</div>
            <div className="mt-1 text-xl font-extrabold text-[#3f2716]">{qty}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiTile label="Projected Shift Sales" value={fmtCurrency(shiftSales, 0)} sub={`${fohCount + bohCount} staff · ${totalHours} total hrs`} />
        <KpiTile label="Loaded Shift Labor" value={fmtCurrency(shiftLabor, 0)} sub="Includes est. 14% payroll taxes" />
        <KpiTile label="Shift Labor Cost %" value={fmtPercent(laborPct)} sub="Target: 22%–30% (hourly + tax)" tone={laborPct <= 28 ? 'good' : laborPct <= 33 ? 'warn' : 'bad'} />
        <KpiTile label="Sales / Labor Hour (SPLH)" value={fmtCurrency(splh, 0)} sub="Benchmark: $55–$85+/hr" tone={splh >= 60 ? 'good' : 'warn'} />
      </div>
    </ToolShell>
  );
}

/* ── 8. How Much Is My Restaurant Worth Calculator ─────────────────────────── */
function RestaurantWorthCalculator() {
  const [annualRevenue, setAnnualRevenue] = useState(1150000);
  const [netProfit, setNetProfit] = useState(110000);
  const [ownerSalary, setOwnerSalary] = useState(75000);
  const [addBacks, setAddBacks] = useState(25000);
  const [ffeValue, setFfeValue] = useState(95000);
  const [multiple, setMultiple] = useState(2.4);

  const sde = netProfit + ownerSalary + addBacks;
  const lowVal = sde * Math.max(1.5, multiple - 0.5);
  const midVal = sde * multiple;
  const highVal = sde * (multiple + 0.5);
  const assetFloor = ffeValue + annualRevenue * 0.1;

  return (
    <ToolShell
      title="Restaurant Valuation Calculator (SDE & Asset Floor)"
      onReset={() => {
        setAnnualRevenue(1150000);
        setNetProfit(110000);
        setOwnerSalary(75000);
        setAddBacks(25000);
        setFfeValue(95000);
        setMultiple(2.4);
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-6">
        <NumberField label="Annual Gross Revenue" value={annualRevenue} onChange={setAnnualRevenue} prefix="$" step={25000} />
        <NumberField label="Reported Annual Net Profit" value={netProfit} onChange={setNetProfit} prefix="$" step={5000} />
        <NumberField label="Owner Salary + Benefits" value={ownerSalary} onChange={setOwnerSalary} prefix="$" step={5000} />
        <NumberField label="Discretionary Add-Backs" value={addBacks} onChange={setAddBacks} prefix="$" step={2500} helper="Interest, depreciation, one-time expenses" />
        <NumberField label="FF&E + Leasehold Asset Value" value={ffeValue} onChange={setFfeValue} prefix="$" step={5000} />
        <NumberField label="SDE Valuation Multiple" value={multiple} onChange={setMultiple} suffix="×" step={0.1} min={1.2} max={5} helper="Typical independent range: 1.8×–3.0×" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiTile label="Seller Discretionary Earnings" value={fmtCurrency(sde, 0)} sub={`${fmtPercent((sde / Math.max(1, annualRevenue)) * 100)} SDE margin`} />
        <KpiTile label="Conservative Value" value={fmtCurrency(lowVal, 0)} sub={`At ${(multiple - 0.5).toFixed(1)}× SDE`} />
        <KpiTile label="Estimated Market Value" value={fmtCurrency(midVal, 0)} sub={`At ${multiple.toFixed(1)}× SDE`} tone="good" />
        <KpiTile label="Upside / Asset Floor" value={`${fmtCurrency(highVal, 0)}`} sub={`Asset sale floor: ~${fmtCurrency(assetFloor, 0)}`} />
      </div>
    </ToolShell>
  );
}

/* ── 9. DoorDash Commission Fee Calculator ─────────────────────────────────── */
function DeliveryCommissionCalculator() {
  const [dineInPrice, setDineInPrice] = useState(42);
  const [markupPct, setMarkupPct] = useState(15);
  const [foodCostPct, setFoodCostPct] = useState(29);
  const [packagingCost, setPackagingCost] = useState(1.85);
  const [monthlyOrders, setMonthlyOrders] = useState(350);

  const deliveryMenuPrice = dineInPrice * (1 + markupPct / 100);
  const foodCost = dineInPrice * (foodCostPct / 100);

  const channels = [
    { name: 'DoorDash Basic (15%)', fee: deliveryMenuPrice * 0.15 },
    { name: 'DoorDash Plus (25%)', fee: deliveryMenuPrice * 0.25 },
    { name: 'DoorDash Premier / Uber Eats (30%)', fee: deliveryMenuPrice * 0.30 },
    { name: 'Direct White-Label (e.g. Drive ~$6.99 + 2.9%)', fee: 6.99 + deliveryMenuPrice * 0.029 },
  ].map(ch => {
    const net = deliveryMenuPrice - ch.fee - foodCost - packagingCost;
    const margin = deliveryMenuPrice > 0 ? (net / deliveryMenuPrice) * 100 : 0;
    return { ...ch, net, margin, monthlyNet: net * monthlyOrders };
  });

  return (
    <ToolShell
      title="DoorDash, Uber Eats & Direct Delivery Profit Calculator"
      onReset={() => {
        setDineInPrice(42);
        setMarkupPct(15);
        setFoodCostPct(29);
        setPackagingCost(1.85);
        setMonthlyOrders(350);
      }}
      onExportCsv={() =>
        downloadCsv(
          'delivery-commission-comparison',
          ['Channel', 'Order Price', 'Platform Fee', 'Food + Packaging', 'Net Profit / Order', 'Margin %', 'Monthly Contribution'],
          channels.map(c => [c.name, deliveryMenuPrice.toFixed(2), c.fee.toFixed(2), (foodCost + packagingCost).toFixed(2), c.net.toFixed(2), c.margin.toFixed(1), c.monthlyNet.toFixed(0)]),
        )
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 mb-6">
        <NumberField label="Dine-In Order Subtotal" value={dineInPrice} onChange={setDineInPrice} prefix="$" />
        <NumberField label="Delivery Menu Markup" value={markupPct} onChange={setMarkupPct} suffix="%" helper={`Listed at ${fmtCurrency(deliveryMenuPrice)}`} />
        <NumberField label="Food Cost % (Dine-In)" value={foodCostPct} onChange={setFoodCostPct} suffix="%" helper={`COGS: ${fmtCurrency(foodCost)}`} />
        <NumberField label="Packaging & Bag Cost" value={packagingCost} onChange={setPackagingCost} prefix="$" step={0.25} />
        <NumberField label="Monthly Delivery Orders" value={monthlyOrders} onChange={setMonthlyOrders} step={25} />
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#e4ddd1]">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#f7f2e8] text-[#5c3a21] uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3">Delivery Channel</th>
              <th className="px-4 py-3 text-right">Listed Order</th>
              <th className="px-4 py-3 text-right">Commission / Fee</th>
              <th className="px-4 py-3 text-right">Net / Order</th>
              <th className="px-4 py-3 text-right">Contribution %</th>
              <th className="px-4 py-3 text-right">Monthly Net</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#efe8dc] bg-white">
            {channels.map(c => (
              <tr key={c.name}>
                <td className="px-4 py-3 font-bold text-[#3f2716]">{c.name}</td>
                <td className="px-4 py-3 text-right">{fmtCurrency(deliveryMenuPrice)}</td>
                <td className="px-4 py-3 text-right text-red-700 font-semibold">-{fmtCurrency(c.fee)}</td>
                <td className={`px-4 py-3 text-right font-extrabold ${c.net > 0 ? 'text-[#19613e]' : 'text-red-700'}`}>{fmtCurrency(c.net)}</td>
                <td className="px-4 py-3 text-right font-semibold">{fmtPercent(c.margin)}</td>
                <td className="px-4 py-3 text-right font-bold text-[#3f2716]">{fmtCurrency(c.monthlyNet, 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ToolShell>
  );
}

/* ── 10. Commercial Kitchen Hood CFM Calculator ────────────────────────────── */
const HOOD_DUTY: Record<string, { wall: number; island: number; nfpa: string }> = {
  'Light Duty (Ovens, Steamers, Combi)': { wall: 200, island: 400, nfpa: 'Semi-Annual (Every 6 Months)' },
  'Medium Duty (Fryers, Griddles, Ranges)': { wall: 300, island: 500, nfpa: 'Quarterly (Every 3 Months)' },
  'Heavy Duty (Charbroilers, Woks, Gas Grill)': { wall: 400, island: 600, nfpa: 'Quarterly (Every 3 Months)' },
  'Extra-Heavy Duty (Wood / Charcoal / Solid Fuel)': { wall: 550, island: 700, nfpa: 'Monthly (Every 30 Days)' },
};

function HoodCfmCalculator() {
  const [duty, setDuty] = useState('Medium Duty (Fryers, Griddles, Ranges)');
  const [hoodLengthFt, setHoodLengthFt] = useState(10);
  const [hoodType, setHoodType] = useState<'wall' | 'island'>('wall');
  const [makeUpPct, setMakeUpPct] = useState(80);

  const spec = HOOD_DUTY[duty] || HOOD_DUTY['Medium Duty (Fryers, Griddles, Ranges)'];
  const cfmPerFt = hoodType === 'wall' ? spec.wall : spec.island;
  const totalExhaustCfm = Math.round(hoodLengthFt * cfmPerFt);
  const makeUpAirCfm = Math.round(totalExhaustCfm * (makeUpPct / 100));
  // Standard grease duct velocity >= 1500 FPM -> Area (sq in) = (CFM / 1500) * 144
  const ductSqIn = Math.round((totalExhaustCfm / 1500) * 144);

  return (
    <ToolShell
      title="Commercial Kitchen Exhaust Hood CFM & Make-Up Air Calculator"
      onReset={() => {
        setDuty('Medium Duty (Fryers, Griddles, Ranges)');
        setHoodLengthFt(10);
        setHoodType('wall');
        setMakeUpPct(80);
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <label className="block sm:col-span-2 lg:col-span-1">
          <span className="block text-xs font-bold text-[#3f2716] mb-1.5">Cooking Equipment Duty</span>
          <select
            value={duty}
            onChange={e => setDuty(e.target.value)}
            className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-sm font-semibold text-[#3f2716]"
          >
            {Object.keys(HOOD_DUTY).map(k => (
              <option key={k} value={k}>{k}</option>
            ))}
          </select>
        </label>
        <NumberField label="Hood Length" value={hoodLengthFt} onChange={setHoodLengthFt} suffix="ft" min={4} max={30} step={1} helper="Add 6 in overhang on each open side" />
        <label className="block">
          <span className="block text-xs font-bold text-[#3f2716] mb-1.5">Canopy Mounting</span>
          <select
            value={hoodType}
            onChange={e => setHoodType(e.target.value as 'wall' | 'island')}
            className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-sm font-semibold text-[#3f2716]"
          >
            <option value="wall">Wall-Mounted Canopy</option>
            <option value="island">Single Island Canopy</option>
          </select>
        </label>
        <NumberField label="Make-Up Air Replacement" value={makeUpPct} onChange={setMakeUpPct} suffix="%" min={60} max={95} helper="IMC standard: 80%–90%" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiTile label="Required Exhaust" value={`${totalExhaustCfm.toLocaleString()} CFM`} sub={`${cfmPerFt} CFM / linear ft`} tone="good" />
        <KpiTile label="Make-Up Air (MUA)" value={`${makeUpAirCfm.toLocaleString()} CFM`} sub={`Prevents negative air pressure`} />
        <KpiTile label="Est. Grease Duct Area" value={`${ductSqIn} sq in`} sub="At 1,500 FPM IMC velocity" />
        <KpiTile label="NFPA 96 Cleaning" value={spec.nfpa} sub="Verify with local AHJ & insurer" tone="warn" />
      </div>
    </ToolShell>
  );
}

/* ── 11. Liquor Pour Cost & Variance Calculator ────────────────────────────── */
function LiquorPourCostCalculator() {
  const [bottleCost, setBottleCost] = useState(28);
  const [bottleMl, setBottleMl] = useState(750);
  const [pourOz, setPourOz] = useState(1.5);
  const [mixerCost, setMixerCost] = useState(0.55);
  const [drinkPrice, setDrinkPrice] = useState(13);
  const [actualMonthlyUsed, setActualMonthlyUsed] = useState(42);
  const [posSoldBottles, setPosSoldBottles] = useState(38);

  const bottleOz = bottleMl / 29.5735;
  const poursPerBottle = pourOz > 0 ? bottleOz / pourOz : 0;
  const spiritCostPerDrink = poursPerBottle > 0 ? bottleCost / poursPerBottle : 0;
  const totalDrinkCost = spiritCostPerDrink + mixerCost;
  const pourCostPct = drinkPrice > 0 ? (totalDrinkCost / drinkPrice) * 100 : 0;
  const varianceBottles = actualMonthlyUsed - posSoldBottles;
  const variancePct = posSoldBottles > 0 ? (varianceBottles / posSoldBottles) * 100 : 0;
  const lostRevenue = Math.max(0, varianceBottles) * poursPerBottle * drinkPrice;

  return (
    <ToolShell
      title="Bar Pour Cost, Bottle Yield & Variance Calculator"
      onReset={() => {
        setBottleCost(28);
        setBottleMl(750);
        setPourOz(1.5);
        setMixerCost(0.55);
        setDrinkPrice(13);
        setActualMonthlyUsed(42);
        setPosSoldBottles(38);
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <NumberField label="Wholesale Bottle Cost" value={bottleCost} onChange={setBottleCost} prefix="$" step={1} />
        <label className="block">
          <span className="block text-xs font-bold text-[#3f2716] mb-1.5">Bottle Size</span>
          <select
            value={bottleMl}
            onChange={e => setBottleMl(parseInt(e.target.value, 10))}
            className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-sm font-semibold text-[#3f2716]"
          >
            <option value={750}>750 ml (25.36 oz)</option>
            <option value={1000}>1 Liter (33.81 oz)</option>
            <option value={1750}>1.75 Liter (59.17 oz)</option>
          </select>
        </label>
        <NumberField label="Standard Pour Size" value={pourOz} onChange={setPourOz} suffix="oz" step={0.25} helper="Spirits: 1.5oz · Wine: 5oz" />
        <NumberField label="Mixer, Ice & Garnish" value={mixerCost} onChange={setMixerCost} prefix="$" step={0.05} />
        <NumberField label="Menu Drink Price" value={drinkPrice} onChange={setDrinkPrice} prefix="$" step={0.5} />
        <NumberField label="Actual Bottles Used / Mo" value={actualMonthlyUsed} onChange={setActualMonthlyUsed} step={1} />
        <NumberField label="POS Theoretical Bottles / Mo" value={posSoldBottles} onChange={setPosSoldBottles} step={1} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiTile label="Pours per Bottle" value={poursPerBottle.toFixed(1)} sub={`Spirit cost: ${fmtCurrency(spiritCostPerDrink)} / pour`} />
        <KpiTile
          label="Drink Pour Cost %"
          value={fmtPercent(pourCostPct)}
          sub={`Target: 18%–22% (Gross profit: ${fmtCurrency(drinkPrice - totalDrinkCost)})`}
          tone={pourCostPct <= 22 ? 'good' : pourCostPct <= 27 ? 'warn' : 'bad'}
        />
        <KpiTile
          label="Bar Variance %"
          value={fmtPercent(variancePct)}
          sub={`${varianceBottles >= 0 ? '+' : ''}${varianceBottles.toFixed(1)} bottles over-poured`}
          tone={variancePct <= 3 ? 'good' : variancePct <= 7 ? 'warn' : 'bad'}
        />
        <KpiTile label="Monthly Lost Sales Value" value={fmtCurrency(lostRevenue, 0)} sub="Potential revenue from shrinkage" tone={lostRevenue > 500 ? 'bad' : 'neutral'} />
      </div>
    </ToolShell>
  );
}

/* ── 12. Cash Drawer Count Sheet Template ──────────────────────────────────── */
const DENOMS = [
  { label: '$100 Bills', val: 100 },
  { label: '$50 Bills', val: 50 },
  { label: '$20 Bills', val: 20 },
  { label: '$10 Bills', val: 10 },
  { label: '$5 Bills', val: 5 },
  { label: '$1 Bills', val: 1 },
  { label: 'Quarters ($0.25)', val: 0.25 },
  { label: 'Dimes ($0.10)', val: 0.1 },
  { label: 'Nickels ($0.05)', val: 0.05 },
  { label: 'Pennies ($0.01)', val: 0.01 },
];

const DEFAULT_COUNTS: Record<string, number> = {
  '$100 Bills': 2,
  '$50 Bills': 4,
  '$20 Bills': 22,
  '$10 Bills': 14,
  '$5 Bills': 18,
  '$1 Bills': 45,
  'Quarters ($0.25)': 36,
  'Dimes ($0.10)': 25,
  'Nickels ($0.05)': 20,
  'Pennies ($0.01)': 30,
};

function CashDrawerCountTool() {
  const [counts, setCounts] = useState<Record<string, number>>(DEFAULT_COUNTS);
  const [startingFloat, setStartingFloat] = useState(300);
  const [posExpectedCash, setPosExpectedCash] = useState(820);
  const [paidOuts, setPaidOuts] = useState(15);

  const totalCashCounted = DENOMS.reduce((s, d) => s + (counts[d.label] || 0) * d.val, 0);
  const safeDrop = totalCashCounted - startingFloat;
  const expectedNetDrop = posExpectedCash - paidOuts;
  const overShort = safeDrop - expectedNetDrop;

  return (
    <ToolShell
      title="End-of-Shift Cash Drawer Count & Safe Drop Sheet"
      onReset={() => {
        setCounts(DEFAULT_COUNTS);
        setStartingFloat(300);
        setPosExpectedCash(820);
        setPaidOuts(15);
      }}
      onExportCsv={() =>
        downloadCsv(
          'cash-drawer-count-sheet',
          ['Denomination', 'Count', 'Total ($)'],
          [
            ...DENOMS.map(d => [d.label, counts[d.label] || 0, ((counts[d.label] || 0) * d.val).toFixed(2)]),
            ['Total Cash Counted', '', totalCashCounted.toFixed(2)],
            ['Less Starting Float', '', startingFloat.toFixed(2)],
            ['Safe Drop Deposit', '', safeDrop.toFixed(2)],
            ['POS Expected Cash (Net of Paid-Outs)', '', expectedNetDrop.toFixed(2)],
            ['Over / Short Variance', '', overShort.toFixed(2)],
          ],
        )
      }
    >
      <div className="grid gap-4 sm:grid-cols-3 mb-6">
        <NumberField label="Starting Register Float" value={startingFloat} onChange={setStartingFloat} prefix="$" step={25} />
        <NumberField label="POS Expected Cash Sales" value={posExpectedCash} onChange={setPosExpectedCash} prefix="$" step={5} />
        <NumberField label="Verified Cash Paid-Outs" value={paidOuts} onChange={setPaidOuts} prefix="$" step={1} helper="With signed receipts" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 mb-6">
        {DENOMS.map(d => {
          const qty = counts[d.label] || 0;
          return (
            <label key={d.label} className="rounded-xl border border-[#e4ddd1] bg-white p-3">
              <div className="flex items-center justify-between text-xs font-bold text-[#3f2716]">
                <span>{d.label}</span>
                <span className="text-[#19613e]">{fmtCurrency(qty * d.val)}</span>
              </div>
              <input
                type="number"
                min={0}
                value={qty}
                onChange={e => setCounts(prev => ({ ...prev, [d.label]: Math.max(0, parseInt(e.target.value, 10) || 0) }))}
                className="mt-2 w-full rounded-lg border border-[#d7cfc0] px-2.5 py-1.5 text-sm font-bold text-[#3f2716] outline-none focus:border-[#19613e]"
              />
            </label>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiTile label="Total Cash in Drawer" value={fmtCurrency(totalCashCounted)} sub="Bills + coins counted" />
        <KpiTile label="Safe Drop Deposit" value={fmtCurrency(safeDrop)} sub={`Leaves ${fmtCurrency(startingFloat)} float`} tone="good" />
        <KpiTile label="Expected Net Cash" value={fmtCurrency(expectedNetDrop)} sub={`POS ${fmtCurrency(posExpectedCash)} − ${fmtCurrency(paidOuts)}`} />
        <KpiTile
          label="Over / Short Variance"
          value={`${overShort >= 0 ? '+' : ''}${fmtCurrency(overShort)}`}
          sub={Math.abs(overShort) <= 2 ? 'Within ±$2 tolerance' : 'Recount & review voids/comps'}
          tone={Math.abs(overShort) <= 2 ? 'good' : Math.abs(overShort) <= 10 ? 'warn' : 'bad'}
        />
      </div>
    </ToolShell>
  );
}

export default function CalculatorEngine({ slug }: { slug: string }) {
  switch (slug) {
    case 'recipe-cost-calculator':
      return <RecipeCostCalculator />;
    case 'menu-engineering-matrix':
      return <MenuEngineeringMatrixTool />;
    case 'restaurant-startup-cost-calculator':
      return <StartupCostCalculator />;
    case 'restaurant-break-even-calculator':
      return <BreakEvenCalculator />;
    case 'restaurant-prime-cost':
      return <PrimeCostCalculator />;
    case 'restaurant-seating-capacity-calculator':
      return <SeatingCapacityCalculator />;
    case 'restaurant-staffing-calculator':
      return <StaffingCalculator />;
    case 'how-much-is-my-restaurant-worth-calculator':
      return <RestaurantWorthCalculator />;
    case 'doordash-commission-fee-for-restaurants':
      return <DeliveryCommissionCalculator />;
    case 'commercial-kitchen-hood-cfm-calculator':
      return <HoodCfmCalculator />;
    case 'how-to-calculate-liquor-pour-cost':
      return <LiquorPourCostCalculator />;
    case 'cash-drawer-count-sheet-template':
      return <CashDrawerCountTool />;
    default:
      return <RecipeCostCalculator />;
  }
}
