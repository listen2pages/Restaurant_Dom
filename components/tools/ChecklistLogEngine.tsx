'use client';

import React, { useMemo, useState } from 'react';
import { CheckSquare, Plus, Square, Trash2 } from 'lucide-react';
import { downloadCsv, fmtCurrency, KpiTile, ToolShell } from './ToolShell';

type ChecklistItem = { id: string; group: string; text: string; points?: number; done: boolean };

function InteractiveChecklist({
  title,
  initialItems,
  scored = false,
  csvName,
}: {
  title: string;
  initialItems: ChecklistItem[];
  scored?: boolean;
  csvName: string;
}) {
  const [items, setItems] = useState<ChecklistItem[]>(initialItems);
  const [activeGroup, setActiveGroup] = useState('All');
  const [newTask, setNewTask] = useState('');

  const groups = useMemo(() => ['All', ...new Set(items.map(i => i.group))], [items]);
  const visible = items.filter(i => activeGroup === 'All' || i.group === activeGroup);

  const doneCount = items.filter(i => i.done).length;
  const pct = items.length > 0 ? Math.round((doneCount / items.length) * 100) : 0;

  const totalPoints = items.reduce((s, i) => s + (i.points || 1), 0);
  const earnedPoints = items.filter(i => i.done).reduce((s, i) => s + (i.points || 1), 0);
  const score100 = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 100;
  const grade = score100 >= 90 ? 'Grade A (Pass)' : score100 >= 80 ? 'Grade B (Minor Fixes)' : 'Grade C / Needs Remediation';

  function addItem() {
    if (!newTask.trim()) return;
    setItems(p => [
      ...p,
      { id: `custom-${Date.now()}`, group: activeGroup === 'All' ? groups[1] || 'General' : activeGroup, text: newTask.trim(), points: 4, done: false },
    ]);
    setNewTask('');
  }

  return (
    <ToolShell
      title={title}
      onReset={() => setItems(initialItems)}
      onExportCsv={() =>
        downloadCsv(
          csvName,
          ['Section', 'Checklist Item', 'Status'],
          items.map(i => [i.group, i.text, i.done ? 'Completed' : 'Pending']),
        )
      }
    >
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <KpiTile label="Completion Progress" value={`${doneCount} / ${items.length}`} sub={`${pct}% checked off`} tone={pct >= 90 ? 'good' : 'neutral'} />
        {scored ? (
          <>
            <KpiTile label="Self-Audit Score" value={`${score100} / 100`} sub={grade} tone={score100 >= 90 ? 'good' : score100 >= 80 ? 'warn' : 'bad'} />
            <KpiTile label="Open Risk Items" value={`${items.length - doneCount}`} sub="Fix critical items before inspector arrives" tone={items.length - doneCount === 0 ? 'good' : 'warn'} />
          </>
        ) : (
          <div className="sm:col-span-2 flex flex-col justify-center rounded-xl border border-[#e4ddd1] bg-[#faf7f2] p-4">
            <div className="flex justify-between text-xs font-bold text-[#3f2716] mb-2">
              <span>Checklist Progress</span>
              <span>{pct}%</span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-[#e4ddd1]">
              <div className="h-full rounded-full bg-[#19613e] transition-all duration-300" style={{ width: `${pct}%` }} />
            </div>
          </div>
        )}
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5 print:hidden">
        {groups.map(g => (
          <button
            key={g}
            type="button"
            onClick={() => setActiveGroup(g)}
            className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
              activeGroup === g ? 'bg-[#19613e] text-white' : 'border border-[#d7cfc0] bg-white text-[#3f2716] hover:border-[#19613e]'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="space-y-2 mb-5">
        {visible.map(item => (
          <button
            key={item.id}
            type="button"
            onClick={() => setItems(p => p.map(x => (x.id === item.id ? { ...x, done: !x.done } : x)))}
            className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition ${
              item.done ? 'border-[#19613e]/30 bg-[#19613e]/5' : 'border-[#e4ddd1] bg-white hover:border-[#19613e]/40'
            }`}
          >
            {item.done ? (
              <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#19613e]" />
            ) : (
              <Square className="mt-0.5 h-4 w-4 shrink-0 text-[#756b60]" />
            )}
            <div className="flex-1">
              <span className={`text-xs sm:text-sm font-semibold ${item.done ? 'line-through text-[#756b60]' : 'text-[#3f2716]'}`}>
                {item.text}
              </span>
              <span className="ml-2 inline-block rounded bg-[#f1ece2] px-2 py-0.5 text-[10px] font-bold text-[#5c3a21]">
                {item.group}
              </span>
              {scored && item.points && item.points >= 8 ? (
                <span className="ml-1.5 inline-block rounded bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-800">
                  Critical ({item.points} pts)
                </span>
              ) : null}
            </div>
          </button>
        ))}
      </div>

      <div className="flex gap-2 print:hidden">
        <input
          value={newTask}
          onChange={e => setNewTask(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addItem()}
          placeholder="Add a custom checklist item..."
          className="flex-1 rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-[#19613e]"
        />
        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#19613e] px-4 py-2 text-xs font-bold text-white hover:bg-[#10472c]"
        >
          <Plus className="h-4 w-4" /> Add
        </button>
      </div>
    </ToolShell>
  );
}

/* ── Pre-built Checklist Datasets ──────────────────────────────────────────── */
const LAUNCH_CHECKLIST: ChecklistItem[] = [
  { id: 'l1', group: '90+ Days: Concept & Entity', text: 'Finalize concept, target guest check, and 3-year financial projections', done: false },
  { id: 'l2', group: '90+ Days: Concept & Entity', text: 'Register LLC/S-Corp, obtain IRS EIN, and open dedicated business bank account', done: false },
  { id: 'l3', group: '90+ Days: Concept & Entity', text: 'Negotiate commercial lease (TI allowance, rent abatement, permit & liquor contingencies)', done: false },
  { id: 'l4', group: '60–90 Days: Permits & Buildout', text: 'Submit architectural floor plan & MEP drawings to Health Department for plan review', done: false },
  { id: 'l5', group: '60–90 Days: Permits & Buildout', text: 'Apply for food service permit, liquor license, music license (ASCAP/BMI), and sales tax permit', done: false },
  { id: 'l6', group: '60–90 Days: Permits & Buildout', text: 'Secure BOP, general liability, liquor liability, and workers comp insurance + landlord COI', done: false },
  { id: 'l7', group: '30–60 Days: Equipment & Menu', text: 'Order commercial kitchen equipment, verify NSF certification, and test exhaust hood & Ansul', done: false },
  { id: 'l8', group: '30–60 Days: Equipment & Menu', text: 'Cost every recipe to ≤ 28–30% food cost and program menu, tax rates & modifiers in POS', done: false },
  { id: 'l9', group: '30–60 Days: Equipment & Menu', text: 'Open broadline food distributor, produce, linen, and beverage vendor accounts', done: false },
  { id: 'l10', group: 'Final 30 Days: Team & Launch', text: 'Pass final building, fire marshal, and health department inspections for Certificate of Occupancy', done: false },
  { id: 'l11', group: 'Final 30 Days: Team & Launch', text: 'Hire & train FOH/BOH staff, verify ServSafe & TIPS certificates, and run 2 mock soft-opening nights', done: false },
  { id: 'l12', group: 'Final 30 Days: Team & Launch', text: 'Claim Google Business Profile, verify POS live card transaction, and launch grand opening campaign', done: false },
];

const DAILY_SHIFT_CHECKLIST: ChecklistItem[] = [
  { id: 'd1', group: 'Kitchen Open', text: 'Log walk-in cooler (≤ 41°F) and freezer (≤ 0°F) temperatures before prep begins', done: false },
  { id: 'd2', group: 'Kitchen Open', text: 'Turn on exhaust hood, make-up air, fryers, flat top, and verify pilot lights', done: false },
  { id: 'd3', group: 'Kitchen Open', text: 'Set up sanitizer buckets (test strip ppm), 3-compartment sink, and verify Day Dots FIFO rotation', done: false },
  { id: 'd4', group: 'FOH & Host Open', text: 'Count opening cash drawer float ($300), verify POS terminals, receipt printers, and WiFi', done: false },
  { id: 'd5', group: 'FOH & Host Open', text: 'Inspect dining room lighting, clean tables/booths, spotless menus, and stocked restrooms', done: false },
  { id: 'd6', group: 'Bar Open', text: 'Fill ice wells, cut fresh garnishes, check draft CO2/glycol gauges, and wipe down speed rails', done: false },
  { id: 'd7', group: 'Kitchen Close', text: 'Cool hot sauces/soups via 2-stage ice wand method; wrap, label, and date every pan', done: false },
  { id: 'd8', group: 'Kitchen Close', text: 'Shut off gas valves, filter fryer oil, scrape flat top, pull mats, and deck-scrub floors', done: false },
  { id: 'd9', group: 'FOH & Manager Close', text: 'Run POS Z-report, reconcile cash drawer safe drop, audit voids/comps, and lock liquor room & doors', done: false },
];

const CLEANING_CHECKLIST: ChecklistItem[] = [
  { id: 'c1', group: 'Daily Shift', text: 'Sanitize all cutting boards, prep tables, and food-contact surfaces (Quat 200 ppm or Bleach 50–100 ppm)', done: false },
  { id: 'c2', group: 'Daily Shift', text: 'Empty & clean grease traps on flat tops/charbroilers; change foil liners on catch trays', done: false },
  { id: 'c3', group: 'Daily Shift', text: 'Wash rubber floor mats, sweep & degrease kitchen floors, and sanitize floor drain strainers', done: false },
  { id: 'c4', group: 'Daily Shift', text: 'Clean and restock guest & staff restrooms (toilets, mirrors, soap, paper towels, odor check)', done: false },
  { id: 'c5', group: 'Weekly Deep Clean', text: 'Boil out deep fryers, delime commercial dishwasher spray arms, and flush bar floor drains with enzyme gel', done: false },
  { id: 'c6', group: 'Weekly Deep Clean', text: 'Run hood baffle filters through dish machine and wipe down stainless walls behind cook line', done: false },
  { id: 'c7', group: 'Weekly Deep Clean', text: 'Deep clean walk-in cooler shelving, door gaskets, and pull equipment out to sweep behind', done: false },
  { id: 'c8', group: 'Monthly / Quarterly', text: 'Brush/vacuum refrigerator condenser coils, descale ice machine bin, and schedule NFPA 96 hood cleaning', done: false },
];

const HEALTH_INSPECTION_CHECKLIST: ChecklistItem[] = [
  { id: 'h1', group: 'Temperature Control', text: 'All cold-holding units and prep tables hold TCS foods at ≤ 41°F (calibrated probe verified)', points: 10, done: true },
  { id: 'h2', group: 'Temperature Control', text: 'All hot-holding foods held continuously at ≥ 135°F with active temperature logs', points: 10, done: true },
  { id: 'h3', group: 'Temperature Control', text: '2-stage cooling (135°F→70°F in 2h, 70°F→41°F in +4h) documented on cooling log', points: 10, done: false },
  { id: 'h4', group: 'Hygiene & Handwashing', text: 'Handwashing sinks unobstructed, stocked with hot water (≥100°F), soap, paper towels & sign', points: 10, done: true },
  { id: 'h5', group: 'Hygiene & Handwashing', text: 'Zero bare-hand contact with ready-to-eat foods; single-use gloves changed between tasks', points: 10, done: true },
  { id: 'h6', group: 'Storage & Cross-Contamination', text: 'ServSafe shelf order in walk-in: RTE top → Seafood → Whole Beef/Pork → Ground → Poultry bottom', points: 10, done: false },
  { id: 'h7', group: 'Storage & Cross-Contamination', text: 'All prepped TCS items date-marked (7-day max) and stored ≥ 6 inches off the floor', points: 8, done: true },
  { id: 'h8', group: 'Sanitation & Dish Pit', text: 'Sanitizer buckets & 3-compartment sink test within proper ppm (test strips on site); ice scoop stored outside bin', points: 8, done: true },
  { id: 'h9', group: 'Chemicals & Pests', text: 'All chemical spray bottles labeled and stored below/away from food; zero pest droppings or fruit flies', points: 8, done: true },
  { id: 'h10', group: 'Certifications & Logs', text: 'Certified Food Protection Manager (ServSafe) certificate posted; vomit/diarrhea cleanup kit on site', points: 8, done: true },
  { id: 'h11', group: 'Facility Maintenance', text: 'Self-closing restroom doors working, shatterproof light bulbs intact, air gaps present at indirect drains', points: 8, done: true },
];

const PM_CHECKLIST: ChecklistItem[] = [
  { id: 'm1', group: 'Monthly', text: 'Clean condenser coils on walk-in coolers, reach-ins, prep tables, and bar coolers', done: false },
  { id: 'm2', group: 'Monthly', text: 'Inspect walk-in door gaskets for tears/air leaks and test temperature alarm alerts', done: false },
  { id: 'm3', group: 'Monthly', text: 'Delime commercial dishwasher, inspect spray nozzles, and verify booster heater 180°F rinse', done: false },
  { id: 'm4', group: 'Quarterly', text: 'Pump grease trap/interceptor and log manifest receipt for municipal compliance', done: false },
  { id: 'm5', group: 'Quarterly', text: 'Professional NFPA 96 exhaust hood & rooftop fan cleaning + inspect fan drive belt', done: false },
  { id: 'm6', group: 'Quarterly', text: 'Sanitize & descale commercial ice machine and replace inline water filter cartridges', done: false },
  { id: 'm7', group: 'Semi-Annual', text: 'Licensed Ansul fire suppression inspection (fusible links, nozzles, Class K extinguisher tags)', done: false },
  { id: 'm8', group: 'Semi-Annual', text: 'HVAC & make-up air filter swap, belt tension check, and seasonal thermostat calibration', done: false },
  { id: 'm9', group: 'Annual', text: 'Certified backflow preventer test, fire sprinkler annual check, and espresso grinder burr swap', done: false },
];

const ADA_CHECKLIST: ChecklistItem[] = [
  { id: 'a1', group: 'Entrance & Parking', text: 'Accessible parking stalls with striped access aisle and signage closest to main entrance', points: 10, done: true },
  { id: 'a2', group: 'Entrance & Parking', text: 'Step-free route or ADA ramp (max 1:12 slope) with ≥ 32-inch clear door opening width', points: 10, done: true },
  { id: 'a3', group: 'Dining Room & Bar', text: 'At least 5% of seating (min 1 table) wheelchair accessible: 28–34 in height, 27 in knee clearance', points: 10, done: true },
  { id: 'a4', group: 'Dining Room & Bar', text: 'Main aisles maintain ≥ 36 inches clear width without chairs/displays blocking travel path', points: 10, done: false },
  { id: 'a5', group: 'Restrooms', text: '60-inch wheelchair turning radius inside accessible stall, grab bars mounted, sink pipes insulated', points: 10, done: true },
  { id: 'a6', group: 'Restrooms', text: 'Tactile Braille restroom signage mounted 48–60 in high on latch side of door', points: 8, done: false },
  { id: 'a7', group: 'Menus & Service Animals', text: 'Staff trained on the 2 legal ADA service dog questions; large-print or accessible digital menu available', points: 10, done: true },
  { id: 'a8', group: 'Website WCAG 2.1 AA', text: 'HTML web menu (not image-only PDF), keyboard navigable ordering, alt text & 4.5:1 text contrast', points: 12, done: false },
];

/* ── 29. Concept-Filterable Kitchen Equipment List & Budget Estimator ──────── */
type EquipItem = { id: number; concept: string; name: string; qty: number; unitCost: number; included: boolean };
const DEFAULT_EQUIPMENT: EquipItem[] = [
  { id: 1, concept: 'Core Kitchen', name: 'Type 1 Exhaust Hood + Make-Up Air + Ansul', qty: 1, unitCost: 24000, included: true },
  { id: 2, concept: 'Core Kitchen', name: 'Walk-In Cooler / Freezer Combo (8×10)', qty: 1, unitCost: 16500, included: true },
  { id: 3, concept: 'Core Kitchen', name: '36" Commercial 6-Burner Range w/ Oven', qty: 1, unitCost: 4800, included: true },
  { id: 4, concept: 'Core Kitchen', name: 'Commercial Deep Fryer (40–50 lb)', qty: 2, unitCost: 1950, included: true },
  { id: 5, concept: 'Core Kitchen', name: '48" Refrigerated Sandwich / Salad Prep Table', qty: 1, unitCost: 3400, included: true },
  { id: 6, concept: 'Core Kitchen', name: 'High-Temp Undercounter / Door Commercial Dishwasher', qty: 1, unitCost: 6800, included: true },
  { id: 7, concept: 'Core Kitchen', name: '3-Compartment Sink + Hand Sinks + Prep Tables (NSF)', qty: 1, unitCost: 4200, included: true },
  { id: 8, concept: 'Core Kitchen', name: 'Commercial Ice Machine (400–500 lb/day) + Bin', qty: 1, unitCost: 4600, included: true },
  { id: 9, concept: 'Pizzeria / Bakery', name: 'Double-Deck Commercial Pizza / Deck Oven', qty: 1, unitCost: 12500, included: false },
  { id: 10, concept: 'Pizzeria / Bakery', name: '60 qt Commercial Spiral Dough Mixer', qty: 1, unitCost: 5400, included: false },
  { id: 11, concept: 'Cafe / Bar', name: '2-Group Commercial Espresso Machine + Grinders', qty: 1, unitCost: 11200, included: false },
  { id: 12, concept: 'Cafe / Bar', name: 'Underbar Ice Bin, 3-Tap Kegerator & Glass Chiller', qty: 1, unitCost: 5800, included: false },
  { id: 13, concept: 'Smallwares & POS', name: 'POS Terminals, Kitchen Display (KDS) & Printers', qty: 1, unitCost: 4900, included: true },
  { id: 14, concept: 'Smallwares & POS', name: 'Pots, Hotel Pans, Chef Knives, Shelving & Dinnerware', qty: 1, unitCost: 7500, included: true },
];

function EquipmentBudgetTool() {
  const [items, setItems] = useState<EquipItem[]>(DEFAULT_EQUIPMENT);
  const [filter, setFilter] = useState('All');

  const categories = ['All', 'Core Kitchen', 'Pizzeria / Bakery', 'Cafe / Bar', 'Smallwares & POS'];
  const visible = items.filter(i => filter === 'All' || i.concept === filter);
  const totalBudget = items.filter(i => i.included).reduce((s, i) => s + i.qty * i.unitCost, 0);
  const selectedCount = items.filter(i => i.included).length;

  return (
    <ToolShell
      title="Commercial Kitchen Equipment Checklist & Budget Estimator"
      onReset={() => setItems(DEFAULT_EQUIPMENT)}
      onExportCsv={() =>
        downloadCsv(
          'restaurant-kitchen-equipment-list',
          ['Category', 'Equipment Item', 'Included', 'Qty', 'Unit Cost ($)', 'Total ($)'],
          items.map(i => [i.concept, i.name, i.included ? 'Yes' : 'No', i.qty, i.unitCost, i.included ? i.qty * i.unitCost : 0]),
        )
      }
    >
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <KpiTile label="Selected Equipment Items" value={`${selectedCount} / ${items.length}`} sub="Toggle items to match your concept" />
        <KpiTile label="Estimated Equipment Total" value={fmtCurrency(totalBudget, 0)} sub="New commercial NSF pricing" tone="good" />
        <KpiTile label="Est. Used / Auction Savings" value={fmtCurrency(totalBudget * 0.35, 0)} sub="Typical 35% savings on non-refrigeration used gear" />
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5 print:hidden">
        {categories.map(c => (
          <button
            key={c}
            type="button"
            onClick={() => setFilter(c)}
            className={`rounded-full px-3 py-1.5 text-xs font-bold ${filter === c ? 'bg-[#19613e] text-white' : 'border border-[#d7cfc0] bg-white text-[#3f2716]'}`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#e4ddd1] mb-4">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#f7f2e8] text-[#5c3a21] uppercase tracking-wider">
            <tr>
              <th className="px-3 py-2.5">Need?</th>
              <th className="px-3 py-2.5">Equipment Item</th>
              <th className="px-3 py-2.5">Qty</th>
              <th className="px-3 py-2.5">Unit Cost ($)</th>
              <th className="px-3 py-2.5 text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#efe8dc] bg-white">
            {visible.map(i => (
              <tr key={i.id} className={i.included ? '' : 'opacity-55'}>
                <td className="px-3 py-2">
                  <input
                    type="checkbox"
                    checked={i.included}
                    onChange={e => setItems(p => p.map(x => (x.id === i.id ? { ...x, included: e.target.checked } : x)))}
                    className="h-4 w-4 accent-[#19613e]"
                  />
                </td>
                <td className="px-3 py-2 font-bold text-[#3f2716]">
                  {i.name}
                  <span className="ml-2 rounded bg-[#f1ece2] px-1.5 py-0.5 text-[10px] font-semibold text-[#5c3a21]">{i.concept}</span>
                </td>
                <td className="p-2">
                  <input type="number" min={1} value={i.qty} onChange={e => setItems(p => p.map(x => (x.id === i.id ? { ...x, qty: Math.max(1, parseInt(e.target.value, 10) || 1) } : x)))} className="w-14 rounded border border-[#e4ddd1] px-2 py-1 font-semibold" />
                </td>
                <td className="p-2">
                  <input type="number" step={100} value={i.unitCost} onChange={e => setItems(p => p.map(x => (x.id === i.id ? { ...x, unitCost: parseFloat(e.target.value) || 0 } : x)))} className="w-24 rounded border border-[#e4ddd1] px-2 py-1 font-semibold" />
                </td>
                <td className="px-3 py-2 text-right font-bold text-[#19613e]">{fmtCurrency(i.included ? i.qty * i.unitCost : 0, 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ToolShell>
  );
}

/* ── 30. Kitchen Prep List Builder ─────────────────────────────────────────── */
type PrepRow = { id: number; item: string; station: string; unit: string; par: number; onHand: number };
const DEFAULT_PREP: PrepRow[] = [
  { id: 1, item: 'Marinated Chicken Breast (7oz portions)', station: 'Grill', unit: 'portions', par: 60, onHand: 18 },
  { id: 2, item: 'House Marinara Sauce', station: 'Sauté', unit: 'quarts', par: 16, onHand: 5 },
  { id: 3, item: 'Washed & Cut Romaine Lettuce', station: 'Garde Manger', unit: 'hotel pans', par: 4, onHand: 1.5 },
  { id: 4, item: 'Hand-Cut Fries (blanched)', station: 'Fry', unit: 'lbs', par: 40, onHand: 12 },
  { id: 5, item: 'Garlic Herb Compound Butter', station: 'Grill', unit: 'lbs', par: 6, onHand: 4 },
];

function KitchenPrepListTool() {
  const [rows, setRows] = useState<PrepRow[]>(DEFAULT_PREP);

  return (
    <ToolShell
      title="Daily Kitchen Prep List & Par-Level Builder"
      onReset={() => setRows(DEFAULT_PREP)}
      onExportCsv={() =>
        downloadCsv(
          'daily-kitchen-prep-list',
          ['Prep Item', 'Station', 'Unit', 'Par Level', 'On Hand', 'Prep Needed'],
          rows.map(r => [r.item, r.station, r.unit, r.par, r.onHand, Math.max(0, +(r.par - r.onHand).toFixed(1))]),
        )
      }
    >
      <div className="overflow-x-auto rounded-xl border border-[#e4ddd1] mb-4">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#f7f2e8] text-[#5c3a21] uppercase tracking-wider">
            <tr>
              <th className="px-3 py-2.5">Prep Item</th>
              <th className="px-3 py-2.5">Station</th>
              <th className="px-3 py-2.5">Unit</th>
              <th className="px-3 py-2.5">Par</th>
              <th className="px-3 py-2.5">On Hand</th>
              <th className="px-3 py-2.5 text-right">Prep Needed</th>
              <th className="px-2 py-2.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#efe8dc] bg-white">
            {rows.map(r => {
              const need = Math.max(0, +(r.par - r.onHand).toFixed(1));
              return (
                <tr key={r.id}>
                  <td className="p-2"><input value={r.item} onChange={e => setRows(p => p.map(x => (x.id === r.id ? { ...x, item: e.target.value } : x)))} className="w-full min-w-[160px] rounded px-2 py-1 font-bold text-[#3f2716]" /></td>
                  <td className="p-2"><input value={r.station} onChange={e => setRows(p => p.map(x => (x.id === r.id ? { ...x, station: e.target.value } : x)))} className="w-28 rounded border border-[#e4ddd1] px-2 py-1" /></td>
                  <td className="p-2"><input value={r.unit} onChange={e => setRows(p => p.map(x => (x.id === r.id ? { ...x, unit: e.target.value } : x)))} className="w-20 rounded border border-[#e4ddd1] px-2 py-1" /></td>
                  <td className="p-2"><input type="number" step="0.5" value={r.par} onChange={e => setRows(p => p.map(x => (x.id === r.id ? { ...x, par: parseFloat(e.target.value) || 0 } : x)))} className="w-16 rounded border border-[#e4ddd1] px-2 py-1 font-semibold" /></td>
                  <td className="p-2"><input type="number" step="0.5" value={r.onHand} onChange={e => setRows(p => p.map(x => (x.id === r.id ? { ...x, onHand: parseFloat(e.target.value) || 0 } : x)))} className="w-16 rounded border border-[#e4ddd1] px-2 py-1 font-semibold" /></td>
                  <td className="px-3 py-2 text-right font-extrabold text-[#19613e]">{need} {r.unit}</td>
                  <td className="px-2 py-2"><button type="button" onClick={() => setRows(p => p.filter(x => x.id !== r.id))} className="p-1 text-[#756b60] hover:text-red-700" aria-label="Delete row"><Trash2 className="h-3.5 w-3.5" /></button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <button type="button" onClick={() => setRows(p => [...p, { id: Date.now(), item: 'New Prep Item', station: 'Prep', unit: 'quarts', par: 10, onHand: 2 }])} className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[#19613e] px-3.5 py-2 text-xs font-bold text-[#19613e]">
        <Plus className="h-4 w-4" /> Add Prep Line
      </button>
    </ToolShell>
  );
}

/* ── 31. Food Waste Log & Loss Calculator ──────────────────────────────────── */
type WasteRow = { id: number; item: string; station: string; reason: string; qty: number; unitCost: number };
const DEFAULT_WASTE: WasteRow[] = [
  { id: 1, item: 'Spring Mix Greens (lb)', station: 'Garde Manger', reason: 'Spoilage / Expired', qty: 3, unitCost: 6.5 },
  { id: 2, item: 'Ribeye Steak 12oz', station: 'Grill', reason: 'Overcooked / Refire', qty: 2, unitCost: 13.5 },
  { id: 3, item: 'Fresh Salmon Fillet (lb)', station: 'Prep', reason: 'Excess Trim', qty: 1.5, unitCost: 12.0 },
  { id: 4, item: 'Sourdough Loaves', station: 'FOH / Bread', reason: 'Over-Prepped', qty: 4, unitCost: 3.25 },
];

function FoodWasteLogTool() {
  const [rows, setRows] = useState<WasteRow[]>(DEFAULT_WASTE);
  const dailyLoss = rows.reduce((s, r) => s + r.qty * r.unitCost, 0);

  return (
    <ToolShell
      title="Daily Restaurant Food Waste Log & Loss Calculator"
      onReset={() => setRows(DEFAULT_WASTE)}
      onExportCsv={() =>
        downloadCsv(
          'restaurant-food-waste-log',
          ['Item', 'Station', 'Reason', 'Qty', 'Unit Cost ($)', 'Total Loss ($)'],
          rows.map(r => [r.item, r.station, r.reason, r.qty, r.unitCost, (r.qty * r.unitCost).toFixed(2)]),
        )
      }
    >
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <KpiTile label="Today’s Logged Waste" value={fmtCurrency(dailyLoss)} sub={`${rows.length} logged incidents`} tone={dailyLoss > 60 ? 'bad' : 'warn'} />
        <KpiTile label="Projected Monthly Loss" value={fmtCurrency(dailyLoss * 30, 0)} sub="If repeated daily" />
        <KpiTile label="Projected Annual Profit Leak" value={fmtCurrency(dailyLoss * 365, 0)} sub="Direct bottom-line impact" tone="bad" />
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#e4ddd1] mb-4">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#f7f2e8] text-[#5c3a21] uppercase tracking-wider">
            <tr>
              <th className="px-3 py-2.5">Item</th>
              <th className="px-3 py-2.5">Station</th>
              <th className="px-3 py-2.5">Cause</th>
              <th className="px-3 py-2.5">Qty</th>
              <th className="px-3 py-2.5">Unit ($)</th>
              <th className="px-3 py-2.5 text-right">Loss</th>
              <th className="px-2 py-2.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#efe8dc] bg-white">
            {rows.map(r => (
              <tr key={r.id}>
                <td className="p-2"><input value={r.item} onChange={e => setRows(p => p.map(x => (x.id === r.id ? { ...x, item: e.target.value } : x)))} className="w-full min-w-[140px] rounded px-2 py-1 font-bold" /></td>
                <td className="p-2"><input value={r.station} onChange={e => setRows(p => p.map(x => (x.id === r.id ? { ...x, station: e.target.value } : x)))} className="w-24 rounded border border-[#e4ddd1] px-2 py-1" /></td>
                <td className="p-2">
                  <select value={r.reason} onChange={e => setRows(p => p.map(x => (x.id === r.id ? { ...x, reason: e.target.value } : x)))} className="rounded border border-[#e4ddd1] bg-white px-2 py-1">
                    {['Spoilage / Expired', 'Overcooked / Refire', 'Over-Prepped', 'Excess Trim', 'Dropped / Spilled', 'Guest Return'].map(c => <option key={c}>{c}</option>)}
                  </select>
                </td>
                <td className="p-2"><input type="number" step="0.5" value={r.qty} onChange={e => setRows(p => p.map(x => (x.id === r.id ? { ...x, qty: parseFloat(e.target.value) || 0 } : x)))} className="w-16 rounded border border-[#e4ddd1] px-2 py-1 font-semibold" /></td>
                <td className="p-2"><input type="number" step="0.25" value={r.unitCost} onChange={e => setRows(p => p.map(x => (x.id === r.id ? { ...x, unitCost: parseFloat(e.target.value) || 0 } : x)))} className="w-20 rounded border border-[#e4ddd1] px-2 py-1 font-semibold" /></td>
                <td className="px-3 py-2 text-right font-extrabold text-red-700">{fmtCurrency(r.qty * r.unitCost)}</td>
                <td className="px-2 py-2"><button type="button" onClick={() => setRows(p => p.filter(x => x.id !== r.id))} className="p-1 text-[#756b60] hover:text-red-700" aria-label="Remove"><Trash2 className="h-3.5 w-3.5" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button type="button" onClick={() => setRows(p => [...p, { id: Date.now(), item: 'New Wasted Item', station: 'Line', reason: 'Spoilage / Expired', qty: 1, unitCost: 5 }])} className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[#19613e] px-3.5 py-2 text-xs font-bold text-[#19613e]">
        <Plus className="h-4 w-4" /> Log Waste Entry
      </button>
    </ToolShell>
  );
}

/* ── 32. Restaurant Purchase Order Builder ─────────────────────────────────── */
type PoRow = { id: number; sku: string; item: string; qty: number; unit: string; price: number };
const DEFAULT_PO: PoRow[] = [
  { id: 1, sku: 'PRO-104', item: 'Roma Tomatoes (25 lb case)', qty: 3, unit: 'case', price: 29.5 },
  { id: 2, sku: 'MT-221', item: 'Boneless Chicken Breast (40 lb case)', qty: 2, unit: 'case', price: 108.0 },
  { id: 3, sku: 'DRY-088', item: 'Extra Virgin Olive Oil (4×1 gal)', qty: 1, unit: 'case', price: 112.0 },
  { id: 4, sku: 'PKG-410', item: 'Hinged Compostable Clamshell 9×9 (200 ct)', qty: 2, unit: 'case', price: 46.0 },
];

function PurchaseOrderBuilder() {
  const [poNumber, setPoNumber] = useState('PO-2026-0418');
  const [vendor, setVendor] = useState('Regional Broadline Foods');
  const [deliveryDate, setDeliveryDate] = useState('2026-12-26');
  const [rows, setRows] = useState<PoRow[]>(DEFAULT_PO);

  const subtotal = rows.reduce((s, r) => s + r.qty * r.price, 0);

  return (
    <ToolShell
      title="Restaurant Purchase Order (PO) Builder"
      onReset={() => setRows(DEFAULT_PO)}
      onExportCsv={() =>
        downloadCsv(
          poNumber.toLowerCase(),
          ['PO #', 'Vendor', 'SKU', 'Item Description', 'Qty', 'Unit', 'Unit Price ($)', 'Line Total ($)'],
          rows.map(r => [poNumber, vendor, r.sku, r.item, r.qty, r.unit, r.price.toFixed(2), (r.qty * r.price).toFixed(2)]),
        )
      }
    >
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <label className="block">
          <span className="block text-xs font-bold text-[#3f2716] mb-1">PO Number</span>
          <input value={poNumber} onChange={e => setPoNumber(e.target.value)} className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-xs font-bold" />
        </label>
        <label className="block">
          <span className="block text-xs font-bold text-[#3f2716] mb-1">Supplier / Vendor</span>
          <input value={vendor} onChange={e => setVendor(e.target.value)} className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-xs font-bold" />
        </label>
        <label className="block">
          <span className="block text-xs font-bold text-[#3f2716] mb-1">Requested Delivery Date</span>
          <input type="date" value={deliveryDate} onChange={e => setDeliveryDate(e.target.value)} className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-xs font-bold" />
        </label>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#e4ddd1] mb-4">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#f7f2e8] text-[#5c3a21] uppercase tracking-wider">
            <tr>
              <th className="px-3 py-2.5">SKU</th>
              <th className="px-3 py-2.5">Item</th>
              <th className="px-3 py-2.5">Qty</th>
              <th className="px-3 py-2.5">Unit</th>
              <th className="px-3 py-2.5">Unit Price</th>
              <th className="px-3 py-2.5 text-right">Line Total</th>
              <th className="px-2 py-2.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#efe8dc] bg-white">
            {rows.map(r => (
              <tr key={r.id}>
                <td className="p-2"><input value={r.sku} onChange={e => setRows(p => p.map(x => (x.id === r.id ? { ...x, sku: e.target.value } : x)))} className="w-20 rounded border border-[#e4ddd1] px-2 py-1 font-mono" /></td>
                <td className="p-2"><input value={r.item} onChange={e => setRows(p => p.map(x => (x.id === r.id ? { ...x, item: e.target.value } : x)))} className="w-full min-w-[160px] rounded px-2 py-1 font-bold" /></td>
                <td className="p-2"><input type="number" min={1} value={r.qty} onChange={e => setRows(p => p.map(x => (x.id === r.id ? { ...x, qty: parseInt(e.target.value, 10) || 0 } : x)))} className="w-14 rounded border border-[#e4ddd1] px-2 py-1 font-semibold" /></td>
                <td className="p-2"><input value={r.unit} onChange={e => setRows(p => p.map(x => (x.id === r.id ? { ...x, unit: e.target.value } : x)))} className="w-16 rounded border border-[#e4ddd1] px-2 py-1" /></td>
                <td className="p-2"><input type="number" step="0.5" value={r.price} onChange={e => setRows(p => p.map(x => (x.id === r.id ? { ...x, price: parseFloat(e.target.value) || 0 } : x)))} className="w-20 rounded border border-[#e4ddd1] px-2 py-1 font-semibold" /></td>
                <td className="px-3 py-2 text-right font-extrabold text-[#19613e]">{fmtCurrency(r.qty * r.price)}</td>
                <td className="px-2 py-2"><button type="button" onClick={() => setRows(p => p.filter(x => x.id !== r.id))} className="p-1 text-[#756b60] hover:text-red-700" aria-label="Remove"><Trash2 className="h-3.5 w-3.5" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <button type="button" onClick={() => setRows(p => [...p, { id: Date.now(), sku: 'NEW-01', item: 'New Supply Item', qty: 1, unit: 'case', price: 35 }])} className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[#19613e] px-3.5 py-2 text-xs font-bold text-[#19613e] print:hidden">
          <Plus className="h-4 w-4" /> Add Line Item
        </button>
        <div className="rounded-xl border border-[#19613e]/30 bg-[#19613e]/5 px-5 py-3 text-right">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#19613e]">Estimated PO Total</div>
          <div className="text-2xl font-extrabold text-[#124a30]">{fmtCurrency(subtotal)}</div>
        </div>
      </div>
    </ToolShell>
  );
}

export default function ChecklistLogEngine({ slug }: { slug: string }) {
  switch (slug) {
    case 'opening-a-restaurant-checklist':
      return <InteractiveChecklist title="New Restaurant Launch Master Checklist (90-Day Countdown)" initialItems={LAUNCH_CHECKLIST} csvName="opening-a-restaurant-checklist" />;
    case 'restaurant-opening-checklist':
      return <InteractiveChecklist title="Daily Shift Opening & Closing Checklist (FOH · BOH · Bar)" initialItems={DAILY_SHIFT_CHECKLIST} csvName="restaurant-daily-opening-closing-checklist" />;
    case 'commercial-kitchen-cleaning-checklist':
      return <InteractiveChecklist title="Commercial Kitchen Cleaning & Sanitation Schedule" initialItems={CLEANING_CHECKLIST} csvName="commercial-kitchen-cleaning-checklist" />;
    case 'restaurant-health-inspection-checklist':
      return <InteractiveChecklist title="Restaurant Health Inspection Self-Audit Scorer" initialItems={HEALTH_INSPECTION_CHECKLIST} scored csvName="restaurant-health-inspection-audit" />;
    case 'restaurant-preventative-maintenance-checklist':
      return <InteractiveChecklist title="Commercial Equipment Preventative Maintenance Schedule" initialItems={PM_CHECKLIST} csvName="restaurant-preventative-maintenance" />;
    case 'ada-compliance-checklist-for-restaurants':
      return <InteractiveChecklist title="Restaurant ADA Physical & Digital Accessibility Audit" initialItems={ADA_CHECKLIST} scored csvName="restaurant-ada-compliance-audit" />;
    case 'restaurant-kitchen-equipment-list':
      return <EquipmentBudgetTool />;
    case 'kitchen-prep-list-template':
      return <KitchenPrepListTool />;
    case 'food-waste-log-template':
      return <FoodWasteLogTool />;
    case 'restaurant-purchase-order-template':
      return <PurchaseOrderBuilder />;
    default:
      return <InteractiveChecklist title="Restaurant Checklist" initialItems={LAUNCH_CHECKLIST} csvName="restaurant-checklist" />;
  }
}
