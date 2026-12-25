'use client';

import React, { useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, Plus, RefreshCw, Search, Trash2 } from 'lucide-react';
import { downloadCsv, fmtCurrency, fmtPercent, KpiTile, NumberField, ToolShell } from './ToolShell';

/* ── 13. Restaurant Name Generator ─────────────────────────────────────────── */
const NAME_BANKS: Record<string, { prefixes: string[]; roots: string[]; suffixes: string[] }> = {
  'Modern American / Bistro': {
    prefixes: ['Salt &', 'Copper', 'Ember', 'Alder', 'Field', 'Hearth', 'Loom', 'Mercer'],
    roots: ['Table', 'Sparrow', 'Forge', 'Kitchen', 'Common', 'Pantry', 'Grove', 'Row'],
    suffixes: ['Bistro', 'Social', 'House', 'Co.', 'Kitchen', 'Provision', 'Room', 'Club'],
  },
  'Italian / Pizzeria': {
    prefixes: ['Nonna', 'Forno', 'Osteria', 'Bella', 'Via', 'Sorella', 'Vino &', 'Cacio'],
    roots: ['Lupa', 'Rosso', 'Farina', 'Oliva', 'Vero', 'Brava', 'Sera', 'Terra'],
    suffixes: ['Cucina', 'Pizzeria', 'Trattoria', 'Forno', 'Pasta Bar', 'Mercato', 'Kitchen', 'Club'],
  },
  'Cafe / Bakery': {
    prefixes: ['Morning', 'Butter', 'Sunlit', 'Velvet', 'Crumb', 'Wild', 'Honey', 'Roast'],
    roots: ['Flour', 'Bloom', 'Lark', 'Grain', 'Bean', 'Brioche', 'Loaf', 'Steam'],
    suffixes: ['Bakery', 'Coffeehouse', 'Bakehouse', 'Roasters', 'Cafe', 'Patisserie', 'Bar', 'Co.'],
  },
  'Mexican / Taco': {
    prefixes: ['Casa', 'Barrio', 'Sol', 'Fuego', 'Masa', 'Verde', 'Santo', 'Agave'],
    roots: ['Brava', 'Cielo', 'Chili', 'Luna', 'Comal', 'Palma', 'Rico', 'Norte'],
    suffixes: ['Cantina', 'Taqueria', 'Cocina', 'Mezcaleria', 'Kitchen', 'Grill', 'Social', 'Bar'],
  },
  'Asian / Ramen / Sushi': {
    prefixes: ['Kuro', 'Yuzu', 'Umami', 'Bento', 'Nori', 'Miso', 'Sora', 'Koji'],
    roots: ['Bowl', 'Lantern', 'Crane', 'Broth', 'Stone', 'Wave', 'Ember', 'Leaf'],
    suffixes: ['Noodle Bar', 'Izakaya', 'Kitchen', 'Ramen', 'House', 'Sushi', 'Canteen', 'Co.'],
  },
  'Cocktail Bar / Gastropub': {
    prefixes: ['The Velvet', 'Blind', 'Copper', 'Fox &', 'Juniper', 'Midnight', 'Oak &', 'Iron'],
    roots: ['Barrel', 'Hound', 'Rye', 'Parlor', 'Thistle', 'Anchor', 'Glass', 'Craft'],
    suffixes: ['Public House', 'Taproom', 'Lounge', 'Tavern', 'Spirits', 'Social', 'Club', 'Bar'],
  },
};

function RestaurantNameGeneratorTool() {
  const [cuisine, setCuisine] = useState('Modern American / Bistro');
  const [seedWord, setSeedWord] = useState('');
  const [seedIdx, setSeedIdx] = useState(0);
  const [copiedName, setCopiedName] = useState<string | null>(null);

  const names = useMemo(() => {
    const bank = NAME_BANKS[cuisine] || NAME_BANKS['Modern American / Bistro'];
    const custom = seedWord.trim();
    const out: string[] = [];
    for (let i = 0; i < 12; i++) {
      const p = bank.prefixes[(i + seedIdx) % bank.prefixes.length];
      const r = bank.roots[(i * 3 + seedIdx + 1) % bank.roots.length];
      const s = bank.suffixes[(i * 2 + seedIdx + 2) % bank.suffixes.length];
      if (custom && i % 3 === 0) {
        out.push(`${custom} ${s}`);
      } else if (custom && i % 3 === 1) {
        out.push(`${p} ${custom}`);
      } else if (i % 2 === 0) {
        out.push(`${p} ${r}`);
      } else {
        out.push(`${r} ${s}`);
      }
    }
    return [...new Set(out)];
  }, [cuisine, seedWord, seedIdx]);

  async function copyOne(name: string) {
    try {
      await navigator.clipboard.writeText(name);
      setCopiedName(name);
      setTimeout(() => setCopiedName(null), 1500);
    } catch {}
  }

  return (
    <ToolShell
      title="Restaurant Name Generator & Trademark Checker"
      onReset={() => {
        setCuisine('Modern American / Bistro');
        setSeedWord('');
        setSeedIdx(0);
      }}
      copyText={() => names.join('\n')}
    >
      <div className="grid gap-4 sm:grid-cols-3 mb-5">
        <label className="block">
          <span className="block text-xs font-bold text-[#3f2716] mb-1.5">Cuisine / Concept</span>
          <select
            value={cuisine}
            onChange={e => setCuisine(e.target.value)}
            className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-sm font-semibold text-[#3f2716]"
          >
            {Object.keys(NAME_BANKS).map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="block text-xs font-bold text-[#3f2716] mb-1.5">Optional Word (City, Family, Dish)</span>
          <input
            type="text"
            placeholder="e.g. Harbor, Oak, Marlo"
            value={seedWord}
            onChange={e => setSeedWord(e.target.value)}
            className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-sm font-semibold text-[#3f2716] outline-none focus:border-[#19613e]"
          />
        </label>
        <div className="flex items-end">
          <button
            type="button"
            onClick={() => setSeedIdx(v => v + 1)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#19613e] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#10472c]"
          >
            <RefreshCw className="h-4 w-4" /> Generate Fresh Batch
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {names.map(name => (
          <div key={name} className="flex items-center justify-between gap-2 rounded-xl border border-[#e4ddd1] bg-[#faf7f2] px-4 py-3">
            <div>
              <div className="text-sm font-extrabold text-[#3f2716]">{name}</div>
              <a
                href={`https://tmsearch.uspto.gov/search/search-information`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#19613e] hover:underline"
              >
                Check USPTO <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <button
              type="button"
              onClick={() => copyOne(name)}
              className="rounded-lg border border-[#d7cfc0] bg-white p-2 text-[#3f2716] hover:border-[#19613e] hover:text-[#19613e]"
              aria-label={`Copy ${name}`}
            >
              {copiedName === name ? <Check className="h-4 w-4 text-[#19613e]" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
        ))}
      </div>
    </ToolShell>
  );
}

/* ── 14. Negative Review Response Generator ────────────────────────────────── */
const REVIEW_SCENARIOS: Record<string, { opener: string; action: string; close: string }> = {
  'Slow Service / Long Wait': {
    opener: 'we fell short on pacing during your visit, and you should never feel forgotten at our tables.',
    action: 'I have reviewed our floor staffing and kitchen ticket times from that shift with our management team so we can tighten table pacing during peak hours.',
    close: 'We would genuinely appreciate a chance to host you again on a smoother night—please reach out to me directly so I can personally look after your table.',
  },
  'Cold or Undercooked Food': {
    opener: 'your dish arrived below the temperature and execution standard we hold our kitchen to.',
    action: 'I shared your note directly with our chef and expo team to inspect our plating pass and cooking specs on that item.',
    close: 'Please email me directly with the date of your visit so we can make this right and welcome you back for the meal you expected.',
  },
  'High Prices / Small Portions': {
    opener: 'you left feeling that the portion size did not match the value of your check.',
    action: 'We source fresh ingredients daily and review both portion weights and menu pricing carefully, so candid feedback like yours helps us audit plating consistency on the line.',
    close: 'Thank you for letting us know, and please feel free to reach out directly so we can hear which dishes missed the mark.',
  },
  'Rude Staff or Manager': {
    opener: 'your interaction with our team felt anything less than warm and welcoming.',
    action: 'Genuine hospitality is non-negotiable for us, and I am addressing this privately with our floor leadership and service team right away.',
    close: 'I would appreciate the chance to speak with you directly and restore your trust in our team.',
  },
  'Wrong Takeout / Missing Delivery Item': {
    opener: 'your takeout order arrived incomplete—there is nothing more frustrating than unpacking dinner at home and finding something missing.',
    action: 'We are reinforcing our two-step bag-check protocol at the takeout counter so every item and condiment is verified before sealing.',
    close: 'Please contact us directly with your order number so we can resolve the missing item immediately.',
  },
  'Food Poisoning Allegation': {
    opener: 'you felt unwell after dining with us—guest safety is our absolute highest priority.',
    action: 'We take every health report seriously and immediately audit our temperature logs, batch dates, and sanitation records for the date in question.',
    close: 'Please email or call our general manager directly with the exact date, time, and dishes ordered so we can investigate thoroughly and follow up with you offline.',
  },
  'Fake / No-Comment 1-Star Review': {
    opener: 'we see your rating, though we have no details or record matching a visit in our system.',
    action: 'We read every piece of guest feedback carefully to improve our food and service.',
    close: 'If you did dine with us recently, please reach out to our manager directly with the date of your visit so we can look into what happened.',
  },
};

function ReviewResponseGenerator() {
  const [scenario, setScenario] = useState('Slow Service / Long Wait');
  const [tone, setTone] = useState<'warm' | 'professional' | 'brief'>('warm');
  const [guestName, setGuestName] = useState('Alex');
  const [restaurantName, setRestaurantName] = useState('Harvest & Hearth');
  const [managerEmail, setManagerEmail] = useState('manager@yourrestaurant.com');

  const reply = useMemo(() => {
    const s = REVIEW_SCENARIOS[scenario] || REVIEW_SCENARIOS['Slow Service / Long Wait'];
    const hi = guestName.trim() ? `Hi ${guestName.trim()},` : 'Hello,';
    if (tone === 'brief') {
      return `${hi}\n\nThank you for sharing your feedback about ${restaurantName}. We're sorry ${s.opener} ${s.action} Please reach out to us at ${managerEmail} so we can follow up directly.\n\nBest,\nThe ${restaurantName} Team`;
    }
    if (tone === 'professional') {
      return `${hi}\n\nThank you for taking the time to review ${restaurantName}. We are sorry to hear that ${s.opener}\n\n${s.action} ${s.close}\n\nYou can reach me directly at ${managerEmail}.\n\nSincerely,\nManagement · ${restaurantName}`;
    }
    return `${hi}\n\nThank you for being candid with us about your recent visit to ${restaurantName}. I am genuinely sorry that ${s.opener}\n\n${s.action}\n\n${s.close} Please drop me a quick note at ${managerEmail} whenever it's convenient.\n\nWarm regards,\nOwner & Team · ${restaurantName}`;
  }, [scenario, tone, guestName, restaurantName, managerEmail]);

  return (
    <ToolShell
      title="Negative Restaurant Review Response Generator"
      onReset={() => {
        setScenario('Slow Service / Long Wait');
        setTone('warm');
        setGuestName('Alex');
        setRestaurantName('Harvest & Hearth');
        setManagerEmail('manager@yourrestaurant.com');
      }}
      copyText={() => reply}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-5">
        <label className="block sm:col-span-2 lg:col-span-1">
          <span className="block text-xs font-bold text-[#3f2716] mb-1.5">Complaint Scenario</span>
          <select
            value={scenario}
            onChange={e => setScenario(e.target.value)}
            className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-sm font-semibold text-[#3f2716]"
          >
            {Object.keys(REVIEW_SCENARIOS).map(k => (
              <option key={k} value={k}>{k}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="block text-xs font-bold text-[#3f2716] mb-1.5">Response Tone</span>
          <select
            value={tone}
            onChange={e => setTone(e.target.value as 'warm' | 'professional' | 'brief')}
            className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-sm font-semibold text-[#3f2716]"
          >
            <option value="warm">Warm & Empathetic</option>
            <option value="professional">Calm & Professional</option>
            <option value="brief">Short & Direct</option>
          </select>
        </label>
        <label className="block">
          <span className="block text-xs font-bold text-[#3f2716] mb-1.5">Reviewer First Name</span>
          <input value={guestName} onChange={e => setGuestName(e.target.value)} className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-sm font-semibold text-[#3f2716]" />
        </label>
        <label className="block">
          <span className="block text-xs font-bold text-[#3f2716] mb-1.5">Restaurant Name</span>
          <input value={restaurantName} onChange={e => setRestaurantName(e.target.value)} className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-sm font-semibold text-[#3f2716]" />
        </label>
        <label className="block sm:col-span-2">
          <span className="block text-xs font-bold text-[#3f2716] mb-1.5">Direct Contact Email (Take Conversation Offline)</span>
          <input value={managerEmail} onChange={e => setManagerEmail(e.target.value)} className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-sm font-semibold text-[#3f2716]" />
        </label>
      </div>

      <div className="rounded-xl border border-[#e4ddd1] bg-[#faf7f2] p-5">
        <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#19613e]">Ready-to-Post Public Reply</div>
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#3f2716]">{reply}</pre>
      </div>
    </ToolShell>
  );
}

/* ── 15. Restaurant Business Plan Builder ──────────────────────────────────── */
function BusinessPlanBuilder() {
  const [fields, setFields] = useState({
    name: 'Copper & Grain Bistro',
    concept: '65-seat neighborhood fast-casual & wood-fired flatbread bistro',
    location: 'Downtown mixed-use corridor (2,200 sq ft, 2nd-generation space)',
    mission: 'Serve seasonal scratch-cooked plates in under 12 minutes at an approachable $24 average check.',
    market: 'Young professionals within a 1.5-mile radius (median household income $88k) + evening neighborhood families.',
    fundingAsk: '$320,000 (SBA 7(a) loan + $80,000 owner equity)',
    year1Sales: '$1,080,000 gross revenue · Target Prime Cost 58% · Net Margin 11%',
  });

  const doc = `# Restaurant Business Plan: ${fields.name}\n\n## 1. Executive Summary & Concept\n${fields.concept}\nLocation: ${fields.location}\n\n## 2. Mission & Brand Promise\n${fields.mission}\n\n## 3. Target Market & Demand Validation\n${fields.market}\n\n## 4. Funding Request & Capital Structure\n${fields.fundingAsk}\n\n## 5. Year 1 Financial Projections\n${fields.year1Sales}\n`;

  return (
    <ToolShell
      title="One-Page & SBA Restaurant Business Plan Builder"
      copyText={() => doc}
      onReset={() =>
        setFields({
          name: 'Copper & Grain Bistro',
          concept: '65-seat neighborhood fast-casual & wood-fired flatbread bistro',
          location: 'Downtown mixed-use corridor (2,200 sq ft, 2nd-generation space)',
          mission: 'Serve seasonal scratch-cooked plates in under 12 minutes at an approachable $24 average check.',
          market: 'Young professionals within a 1.5-mile radius (median household income $88k) + evening neighborhood families.',
          fundingAsk: '$320,000 (SBA 7(a) loan + $80,000 owner equity)',
          year1Sales: '$1,080,000 gross revenue · Target Prime Cost 58% · Net Margin 11%',
        })
      }
    >
      <div className="grid gap-4 md:grid-cols-2 mb-6 print:hidden">
        {(
          [
            ['name', 'Restaurant Name'],
            ['concept', 'Concept & Service Format'],
            ['location', 'Target Location & Square Footage'],
            ['fundingAsk', 'Capital Ask & Funding Mix'],
            ['mission', 'Mission Statement & Edge'],
            ['market', 'Target Guests & Demographics'],
            ['year1Sales', 'Year 1 Revenue & Margin Targets'],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className={key === 'year1Sales' ? 'md:col-span-2 block' : 'block'}>
            <span className="block text-xs font-bold text-[#3f2716] mb-1.5">{label}</span>
            <textarea
              rows={2}
              value={fields[key]}
              onChange={e => setFields(p => ({ ...p, [key]: e.target.value }))}
              className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-sm text-[#3f2716] outline-none focus:border-[#19613e]"
            />
          </label>
        ))}
      </div>

      <div className="rounded-xl border border-[#e4ddd1] bg-[#faf7f2] p-6">
        <h3 className="text-xl font-extrabold text-[#3f2716]">{fields.name} — Executive Business Plan</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 text-sm text-[#5c3a21]">
          <div><strong className="block text-[#19613e]">Concept & Format</strong>{fields.concept}</div>
          <div><strong className="block text-[#19613e]">Location Strategy</strong>{fields.location}</div>
          <div><strong className="block text-[#19613e]">Mission Statement</strong>{fields.mission}</div>
          <div><strong className="block text-[#19613e]">Target Market</strong>{fields.market}</div>
          <div><strong className="block text-[#19613e]">Capital Structure</strong>{fields.fundingAsk}</div>
          <div><strong className="block text-[#19613e]">Year 1 Financial Model</strong>{fields.year1Sales}</div>
        </div>
      </div>
    </ToolShell>
  );
}

/* ── 16. Restaurant Pitch Deck Builder ─────────────────────────────────────── */
function PitchDeckBuilder() {
  const [brand, setBrand] = useState('Ember & Salt Kitchen');
  const [raise, setRaise] = useState('$450,000');
  const [equity, setEquity] = useState('25% equity · 8% preferred return until payback');
  const [unitSales, setUnitSales] = useState('$1.45M Year-1 Sales · 16% EBITDA · 28-month payback');
  const [team, setTeam] = useState('Executive Chef (12 yrs Michelin/bistro) + Operating Partner (multi-unit GM)');

  const slides = [
    { n: '01', title: 'Cover & Concept Hook', body: `${brand} — high-margin modern neighborhood dining built for repeatable unit economics.` },
    { n: '02', title: 'Local Market Gap', body: 'Underserved dining corridor with high foot traffic, $90k+ household income, and limited quality dinner options.' },
    { n: '03', title: 'Menu & Margin Design', body: 'Streamlined 24-item menu engineered for 27% food cost, cross-utilized proteins, and 22% bar pour cost.' },
    { n: '04', title: 'Site & Lease Advantage', body: 'Second-generation restaurant space cutting buildout time by 5 months and saving $180,000 in hood/grease trap capex.' },
    { n: '05', title: 'Unit Economics & Projections', body: unitSales },
    { n: '06', title: 'The Ask & Use of Funds', body: `Raising ${raise}: 45% buildout & equipment, 25% working capital reserve, 15% lease/permits, 15% opening & contingency.` },
    { n: '07', title: 'Investor Terms & Waterfall', body: equity },
    { n: '08', title: 'Founding Leadership Team', body: team },
  ];

  return (
    <ToolShell
      title="8-Slide Restaurant Investor Pitch Deck Builder"
      copyText={() => slides.map(s => `Slide ${s.n} — ${s.title}\n${s.body}`).join('\n\n')}
    >
      <div className="grid gap-4 sm:grid-cols-2 mb-6 print:hidden">
        <label className="block">
          <span className="block text-xs font-bold text-[#3f2716] mb-1">Brand Name</span>
          <input value={brand} onChange={e => setBrand(e.target.value)} className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-sm font-semibold" />
        </label>
        <label className="block">
          <span className="block text-xs font-bold text-[#3f2716] mb-1">Capital Raise Amount</span>
          <input value={raise} onChange={e => setRaise(e.target.value)} className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-sm font-semibold" />
        </label>
        <label className="block">
          <span className="block text-xs font-bold text-[#3f2716] mb-1">Investor Return / Equity Structure</span>
          <input value={equity} onChange={e => setEquity(e.target.value)} className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-sm font-semibold" />
        </label>
        <label className="block">
          <span className="block text-xs font-bold text-[#3f2716] mb-1">Projected Unit Economics</span>
          <input value={unitSales} onChange={e => setUnitSales(e.target.value)} className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-sm font-semibold" />
        </label>
        <label className="block sm:col-span-2">
          <span className="block text-xs font-bold text-[#3f2716] mb-1">Leadership Track Record</span>
          <input value={team} onChange={e => setTeam(e.target.value)} className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-sm font-semibold" />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {slides.map(s => (
          <div key={s.n} className="rounded-xl border border-[#e4ddd1] bg-[#faf7f2] p-4">
            <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#19613e]">Slide {s.n}</div>
            <div className="mt-0.5 text-sm font-extrabold text-[#3f2716]">{s.title}</div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#5c3a21]">{s.body}</p>
          </div>
        ))}
      </div>
    </ToolShell>
  );
}

/* ── 17. Free Restaurant Menu Builder ──────────────────────────────────────── */
type MenuEntry = { id: number; section: string; name: string; desc: string; price: string; tag: string };
const DEFAULT_MENU_TEMPLATE: MenuEntry[] = [
  { id: 1, section: 'Starters', name: 'Whipped Ricotta & Hot Honey', desc: 'Charred sourdough, toasted pistachios, flaky sea salt', price: '13', tag: 'V' },
  { id: 2, section: 'Starters', name: 'Crispy Calamari', desc: 'Meyer lemon aioli, pickled cherry peppers', price: '16', tag: '' },
  { id: 3, section: 'Mains', name: 'Wood-Fired Half Chicken', desc: 'Herb jus, roasted fingerling potatoes, charred broccolini', price: '26', tag: 'GF' },
  { id: 4, section: 'Mains', name: 'Rigatoni alla Vodka', desc: 'San Marzano tomato, Calabrian chili, aged Parmigiano', price: '22', tag: 'V' },
  { id: 5, section: 'Desserts', name: 'Olive Oil Citrus Cake', desc: 'Mascarpone cream, candied orange peel', price: '11', tag: 'V' },
];

function MenuTemplateBuilder() {
  const [restaurant, setRestaurant] = useState('Osteria Verde');
  const [tagline, setTagline] = useState('Seasonal Kitchen · Wood-Fired Plates · Natural Wine');
  const [entries, setEntries] = useState<MenuEntry[]>(DEFAULT_MENU_TEMPLATE);

  const grouped = useMemo(() => {
    const map = new Map<string, MenuEntry[]>();
    for (const e of entries) {
      if (!map.has(e.section)) map.set(e.section, []);
      map.get(e.section)!.push(e);
    }
    return [...map.entries()];
  }, [entries]);

  return (
    <ToolShell
      title="Free Printable Restaurant Menu Template Builder"
      onReset={() => {
        setRestaurant('Osteria Verde');
        setTagline('Seasonal Kitchen · Wood-Fired Plates · Natural Wine');
        setEntries(DEFAULT_MENU_TEMPLATE);
      }}
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3 print:hidden">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="block text-xs font-bold text-[#3f2716] mb-1">Restaurant Name</span>
              <input value={restaurant} onChange={e => setRestaurant(e.target.value)} className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-sm font-bold" />
            </label>
            <label className="block">
              <span className="block text-xs font-bold text-[#3f2716] mb-1">Subtitle / Tagline</span>
              <input value={tagline} onChange={e => setTagline(e.target.value)} className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-sm" />
            </label>
          </div>

          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {entries.map(item => (
              <div key={item.id} className="rounded-xl border border-[#e4ddd1] bg-[#faf7f2] p-3 space-y-2">
                <div className="flex gap-2">
                  <select
                    value={item.section}
                    onChange={e => setEntries(p => p.map(x => (x.id === item.id ? { ...x, section: e.target.value } : x)))}
                    className="rounded border border-[#d7cfc0] bg-white px-2 py-1 text-xs font-bold"
                  >
                    {['Starters', 'Mains', 'Sides', 'Desserts', 'Cocktails'].map(s => <option key={s}>{s}</option>)}
                  </select>
                  <input
                    value={item.name}
                    onChange={e => setEntries(p => p.map(x => (x.id === item.id ? { ...x, name: e.target.value } : x)))}
                    className="flex-1 rounded border border-[#d7cfc0] bg-white px-2 py-1 text-xs font-bold"
                    placeholder="Dish name"
                  />
                  <input
                    value={item.price}
                    onChange={e => setEntries(p => p.map(x => (x.id === item.id ? { ...x, price: e.target.value } : x)))}
                    className="w-16 rounded border border-[#d7cfc0] bg-white px-2 py-1 text-xs font-bold text-right"
                    placeholder="18"
                  />
                  <button
                    type="button"
                    onClick={() => setEntries(p => p.filter(x => x.id !== item.id))}
                    className="rounded p-1 text-[#756b60] hover:text-red-700"
                    aria-label="Remove dish"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="flex gap-2">
                  <input
                    value={item.desc}
                    onChange={e => setEntries(p => p.map(x => (x.id === item.id ? { ...x, desc: e.target.value } : x)))}
                    className="flex-1 rounded border border-[#d7cfc0] bg-white px-2 py-1 text-xs"
                    placeholder="Appetizing description"
                  />
                  <input
                    value={item.tag}
                    onChange={e => setEntries(p => p.map(x => (x.id === item.id ? { ...x, tag: e.target.value } : x)))}
                    className="w-16 rounded border border-[#d7cfc0] bg-white px-2 py-1 text-xs text-center"
                    placeholder="GF/V"
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setEntries(p => [...p, { id: Date.now(), section: 'Mains', name: 'New Menu Dish', desc: 'Key ingredients and preparation method', price: '19', tag: '' }])}
            className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[#19613e] px-3.5 py-2 text-xs font-bold text-[#19613e]"
          >
            <Plus className="h-4 w-4" /> Add Dish
          </button>
        </div>

        {/* Live Printable Menu Preview */}
        <div className="rounded-xl border-2 border-[#3f2716]/20 bg-[#fffdf9] p-7 shadow-inner">
          <div className="border-b border-[#e4ddd1] pb-4 text-center">
            <div className="font-serif text-3xl font-bold tracking-tight text-[#3f2716]">{restaurant}</div>
            <div className="mt-1 text-xs uppercase tracking-[0.2em] text-[#756b60]">{tagline}</div>
          </div>
          <div className="mt-5 space-y-5">
            {grouped.map(([sec, list]) => (
              <div key={sec}>
                <h4 className="border-b border-[#19613e]/30 pb-1 text-xs font-extrabold uppercase tracking-[0.18em] text-[#19613e]">
                  {sec}
                </h4>
                <div className="mt-2.5 space-y-2.5">
                  {list.map(d => (
                    <div key={d.id} className="flex items-start justify-between gap-4">
                      <div>
                        <span className="text-sm font-bold text-[#3f2716]">{d.name}</span>
                        {d.tag ? <span className="ml-1.5 rounded bg-[#f1ece2] px-1.5 py-0.5 text-[10px] font-bold text-[#5c3a21]">{d.tag}</span> : null}
                        <p className="text-xs text-[#756b60]">{d.desc}</p>
                      </div>
                      <span className="text-sm font-bold text-[#3f2716]">{d.price}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-6 border-t border-[#efe8dc] pt-3 text-center text-[10px] text-[#756b60]">
            V = Vegetarian · VG = Vegan · GF = Gluten-Free. Consuming raw or undercooked meats, poultry, seafood, or eggs may increase your risk of foodborne illness.
          </p>
        </div>
      </div>
    </ToolShell>
  );
}

/* ── 18. Restaurant Employee Handbook Builder ──────────────────────────────── */
function EmployeeHandbookBuilder() {
  const [name, setName] = useState('Harbor Table Kitchen');
  const [dressCode, setDressCode] = useState('Black non-slip shoes (mandatory), clean ironed black shirt/apron, hair restrained, minimal jewelry.');
  const [attendance, setAttendance] = useState('Arrive 10 minutes before shift. Call-outs require 4+ hours notice to manager on duty. Two no-call/no-shows may result in termination.');
  const [meals, setMeals] = useState('50% shift meal discount for shifts 5+ hours; family meal served at 4:00 PM daily. No eating on the service floor.');
  const [phones, setPhones] = useState('Personal cell phones remain in lockers/back office during service. Emergency contact via restaurant main line.');
  const [paySchedule, setPaySchedule] = useState('Bi-weekly direct deposit every second Friday. Tips reported accurately at shift close per IRS guidelines.');

  const fullText = `${name.toUpperCase()} — EMPLOYEE HANDBOOK SUMMARY\n\n1. Dress Code & Safety\n${dressCode}\n\n2. Attendance & Punctuality\n${attendance}\n\n3. Employee Meals & Discounts\n${meals}\n\n4. Cell Phone & Social Media Policy\n${phones}\n\n5. Payroll, Tip Reporting & Anti-Harassment\n${paySchedule}\n${name} is an Equal Opportunity Employer with zero tolerance for workplace harassment or discrimination.\n\nACKNOWLEDGMENT SIGNATURE\nEmployee Name: _______________________  Signature: _______________________  Date: __________`;

  return (
    <ToolShell title="Customizable Restaurant Employee Handbook Builder" copyText={() => fullText}>
      <div className="grid gap-4 sm:grid-cols-2 mb-6 print:hidden">
        <label className="block sm:col-span-2">
          <span className="block text-xs font-bold text-[#3f2716] mb-1">Restaurant Name</span>
          <input value={name} onChange={e => setName(e.target.value)} className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-sm font-bold" />
        </label>
        {[
          ['Dress Code & Non-Slip Shoes', dressCode, setDressCode],
          ['Attendance & Call-Out Rules', attendance, setAttendance],
          ['Staff Meals & Discounts', meals, setMeals],
          ['Cell Phone & Floor Conduct', phones, setPhones],
        ].map(([label, val, setter]) => (
          <label key={String(label)} className="block">
            <span className="block text-xs font-bold text-[#3f2716] mb-1">{String(label)}</span>
            <textarea
              rows={3}
              value={String(val)}
              onChange={e => (setter as React.Dispatch<React.SetStateAction<string>>)(e.target.value)}
              className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-xs text-[#3f2716]"
            />
          </label>
        ))}
        <label className="block sm:col-span-2">
          <span className="block text-xs font-bold text-[#3f2716] mb-1">Payroll & Tip Reporting Policy</span>
          <textarea rows={2} value={paySchedule} onChange={e => setPaySchedule(e.target.value)} className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-xs text-[#3f2716]" />
        </label>
      </div>

      <div className="rounded-xl border border-[#e4ddd1] bg-[#faf7f2] p-6">
        <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm leading-relaxed text-[#3f2716]">{fullText}</pre>
      </div>
    </ToolShell>
  );
}

/* ── 19. Restaurant Press Release Generator ────────────────────────────────── */
function PressReleaseBuilder() {
  const [restaurant, setRestaurant] = useState('Alder & Ember');
  const [city, setCity] = useState('Austin, TX');
  const [occasion, setOccasion] = useState('Grand Opening');
  const [dateStr, setDateStr] = useState('May 15, 2026');
  const [founder, setFounder] = useState('Chef Elena Morales');
  const [highlight, setHighlight] = useState('a 55-seat live-fire dining room featuring locally sourced heritage grains and a zero-waste cocktail program');
  const [contact, setContact] = useState('press@alderandember.com · (512) 555-0194');

  const pr = `FOR IMMEDIATE RELEASE\n\n${restaurant.toUpperCase()} ANNOUNCES ${occasion.toUpperCase()} IN ${city.toUpperCase()}\n\n${city.toUpperCase()} — ${dateStr} — ${restaurant} today announced its upcoming ${occasion.toLowerCase()}, introducing ${highlight}.\n\nLed by ${founder}, ${restaurant} was built to deliver warm neighborhood hospitality paired with bold seasonal flavors. Guests can book reservations or preview the full menu starting ${dateStr}.\n\n"We created ${restaurant} to feel like the dining room our neighborhood always wished existed—scratch-cooked food, honest ingredients, and a team that genuinely loves hosting," said ${founder}.\n\nEvent Details:\n• What: ${restaurant} ${occasion}\n• When: ${dateStr}\n• Where: ${city}\n\nMedia Contact & High-Res Photos:\n${contact}\n###`;

  return (
    <ToolShell title="AP-Style Restaurant Press Release Generator" copyText={() => pr}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 mb-5 print:hidden">
        {[
          ['Restaurant Name', restaurant, setRestaurant],
          ['City, State', city, setCity],
          ['Occasion (Grand Opening, New Menu...)', occasion, setOccasion],
          ['Launch / Event Date', dateStr, setDateStr],
          ['Chef / Owner Name', founder, setFounder],
          ['Media Contact Info', contact, setContact],
        ].map(([label, val, setter]) => (
          <label key={String(label)} className="block">
            <span className="block text-xs font-bold text-[#3f2716] mb-1">{String(label)}</span>
            <input value={String(val)} onChange={e => (setter as React.Dispatch<React.SetStateAction<string>>)(e.target.value)} className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-xs font-semibold" />
          </label>
        ))}
        <label className="block sm:col-span-2 lg:col-span-3">
          <span className="block text-xs font-bold text-[#3f2716] mb-1">Key Story Angle / Highlight</span>
          <input value={highlight} onChange={e => setHighlight(e.target.value)} className="w-full rounded-lg border border-[#d7cfc0] bg-white px-3 py-2 text-xs font-semibold" />
        </label>
      </div>
      <div className="rounded-xl border border-[#e4ddd1] bg-[#faf7f2] p-5">
        <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm leading-relaxed text-[#3f2716]">{pr}</pre>
      </div>
    </ToolShell>
  );
}

/* ── 20. 12-Month Restaurant Marketing Calendar ────────────────────────────── */
const DEFAULT_CALENDAR = [
  { month: 'January', theme: 'Dry January & Healthy Winter', promo: 'Zero-proof mocktail flight + weekday lunch combo for New Year resolutions' },
  { month: 'February', theme: 'Valentine’s Day & Super Bowl', promo: 'Pre-paid prix fixe dinner for two + Super Bowl wing & family takeout bundles' },
  { month: 'March', theme: 'St. Patrick’s & Spring Tease', promo: 'Limited-time craft beer pairing + SMS early access to spring menu' },
  { month: 'April', theme: 'Easter Brunch & Tax Day', promo: 'Ticketed Easter brunch buffet + "Tax Relief" happy hour special' },
  { month: 'May', theme: 'Mother’s Day & Patio Opening', promo: 'Highest-volume brunch day: set prix fixe menu + outdoor patio launch night' },
  { month: 'June', theme: 'Father’s Day & Graduation', promo: 'Private dining group packages + grill/steak specials for Father’s Day' },
  { month: 'July', theme: 'Summer Patio & 4th of July', promo: 'Catering BBQ packages + frozen cocktail / spritz social media Reels push' },
  { month: 'August', theme: 'Back-to-School & Restaurant Week', promo: 'Kids-eat-free Tuesdays + weeknight family meal takeout bundles' },
  { month: 'September', theme: 'Fall Menu & Football Kickoff', promo: 'Game-day shareables + autumn harvest menu launch email campaign' },
  { month: 'October', theme: 'Oktoberfest & Halloween', promo: 'Seasonal beer/pretzel tasting + family costume night or late-night cocktail event' },
  { month: 'November', theme: 'Thanksgiving & Black Friday Gift Cards', promo: 'Heat-and-serve Thanksgiving sides + "Buy $100 Gift Card, Get $20 Bonus"' },
  { month: 'December', theme: 'Holiday Parties & New Year’s Eve', promo: 'Corporate private dining buyouts + ticketed NYE champagne dinner' },
];

function MarketingCalendarTool() {
  const [months, setMonths] = useState(DEFAULT_CALENDAR);

  return (
    <ToolShell
      title="12-Month Restaurant Marketing & Holiday Promo Calendar"
      onReset={() => setMonths(DEFAULT_CALENDAR)}
      onExportCsv={() =>
        downloadCsv(
          'restaurant-marketing-calendar',
          ['Month', 'Key Seasonal Theme', 'Campaign & Promotion Plan'],
          months.map(m => [m.month, m.theme, m.promo]),
        )
      }
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {months.map((m, idx) => (
          <div key={m.month} className="rounded-xl border border-[#e4ddd1] bg-[#faf7f2] p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold text-[#19613e]">{m.month}</span>
              <span className="text-[11px] font-semibold text-[#756b60]">{m.theme}</span>
            </div>
            <textarea
              rows={3}
              value={m.promo}
              onChange={e => setMonths(p => p.map((x, i) => (i === idx ? { ...x, promo: e.target.value } : x)))}
              className="mt-2 w-full rounded-lg border border-[#d7cfc0] bg-white p-2 text-xs text-[#3f2716] outline-none focus:border-[#19613e]"
            />
          </div>
        ))}
      </div>
    </ToolShell>
  );
}

/* ── 21. Food Temperature Danger Zone Lookup Chart ─────────────────────────── */
const TEMP_DATA = [
  { food: 'Poultry (Chicken, Turkey, Duck — whole or ground)', cat: 'Cooking', f: 165, hold: '15 sec (instantaneous)', notes: 'Also applies to stuffed meats, stuffing & reheated TCS leftovers' },
  { food: 'Ground Meats (Beef, Pork, Lamb, Sausage)', cat: 'Cooking', f: 155, hold: '17 seconds', notes: 'Mechanically tenderized & injected meats included' },
  { food: 'Whole Steaks, Chops, Roasts (Beef, Pork, Veal) & Fish', cat: 'Cooking', f: 145, hold: '15 seconds (roasts: 4 min)', notes: 'Shell eggs for immediate service also 145°F' },
  { food: 'Hot Holding (Soups, Sauces, Steam Table Entrees)', cat: 'Holding', f: 135, hold: 'Continuous ≥ 135°F', notes: 'Check every 2 hours; discard after 4 hours in danger zone' },
  { food: 'Cold Holding (Walk-In Cooler, Prep Tables, Salads, Dairy)', cat: 'Holding', f: 41, hold: 'Continuous ≤ 41°F', notes: 'Keep cooler thermostat at 36°F–38°F for door-opening buffer' },
  { food: 'Frozen Storage (Walk-In Freezer)', cat: 'Holding', f: 0, hold: '≤ 0°F (-18°C)', notes: 'Thaw under refrigeration ≤ 41°F, never on the counter' },
  { food: 'FDA Danger Zone (Rapid Bacterial Growth)', cat: 'Danger Zone', f: 41, hold: '41°F – 135°F (5°C – 57°C)', notes: 'Maximum cumulative time: 4 hours total (prep + hold)' },
  { food: '2-Stage Cooling — Stage 1', cat: 'Cooling', f: 70, hold: '135°F → 70°F within 2 hrs', notes: 'Use ice wands, shallow metal pans, or blast chiller' },
  { food: '2-Stage Cooling — Stage 2', cat: 'Cooling', f: 41, hold: '70°F → 41°F within +4 hrs', notes: 'Total cooling window must not exceed 6 hours' },
  { food: 'Reheating TCS Food for Hot Holding', cat: 'Reheating', f: 165, hold: 'Reach 165°F within 2 hrs', notes: 'Use stove, oven, or steamer—never reheat in steam table' },
];

function FoodTempDangerZoneTool() {
  const [query, setQuery] = useState('');
  const [unit, setUnit] = useState<'F' | 'C'>('F');
  const [cat, setCat] = useState('All');

  const filtered = TEMP_DATA.filter(
    r =>
      (cat === 'All' || r.cat === cat) &&
      (r.food.toLowerCase().includes(query.toLowerCase()) || r.notes.toLowerCase().includes(query.toLowerCase())),
  );

  const fmtTemp = (f: number) => (unit === 'F' ? `${f}°F` : `${Math.round(((f - 32) * 5) / 9)}°C`);

  return (
    <ToolShell
      title="FDA Food Safety Temperature & Danger Zone Lookup Chart"
      onExportCsv={() =>
        downloadCsv(
          'fda-food-temperature-chart',
          ['Food / Stage', 'Category', 'Target Temp', 'Time / Hold Rule', 'Kitchen Notes'],
          TEMP_DATA.map(r => [r.food, r.cat, fmtTemp(r.f), r.hold, r.notes]),
        )
      }
    >
      <div className="mb-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-900">
        Danger Zone Alert: Keep TCS foods out of <strong>{unit === 'F' ? '41°F – 135°F' : '5°C – 57°C'}</strong>. Maximum cumulative exposure is 4 hours (2 hours if ambient temp exceeds 90°F).
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3 print:hidden">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#756b60]" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search chicken, soup, cooling, cooler..."
            className="w-full rounded-lg border border-[#d7cfc0] bg-white py-2 pl-9 pr-3 text-xs font-semibold outline-none focus:border-[#19613e]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Cooking', 'Holding', 'Cooling', 'Reheating', 'Danger Zone'].map(c => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold ${cat === c ? 'bg-[#19613e] text-white' : 'border border-[#d7cfc0] bg-white text-[#3f2716]'}`}
            >
              {c}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setUnit(u => (u === 'F' ? 'C' : 'F'))}
          className="rounded-lg border border-[#3f2716] bg-[#3f2716] px-3 py-1.5 text-xs font-bold text-white"
        >
          Switch to °{unit === 'F' ? 'C' : 'F'}
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#e4ddd1]">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#f7f2e8] text-[#5c3a21] uppercase tracking-wider">
            <tr>
              <th className="px-3 py-2.5">Food / Process</th>
              <th className="px-3 py-2.5">Category</th>
              <th className="px-3 py-2.5">Min / Target</th>
              <th className="px-3 py-2.5">Hold / Time Rule</th>
              <th className="px-3 py-2.5">Kitchen Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#efe8dc] bg-white">
            {filtered.map(r => (
              <tr key={r.food}>
                <td className="px-3 py-2.5 font-bold text-[#3f2716]">{r.food}</td>
                <td className="px-3 py-2.5"><span className="rounded-full bg-[#f1ece2] px-2.5 py-0.5 font-bold text-[#5c3a21]">{r.cat}</span></td>
                <td className="px-3 py-2.5 font-extrabold text-[#19613e]">{r.cat === 'Danger Zone' ? (unit === 'F' ? '41°F–135°F' : '5°C–57°C') : fmtTemp(r.f)}</td>
                <td className="px-3 py-2.5 font-semibold text-[#3f2716]">{r.hold}</td>
                <td className="px-3 py-2.5 text-[#756b60]">{r.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ToolShell>
  );
}

/* ── 22. Weekly Employee Schedule & Excel Export Builder ───────────────────── */
type ShiftRow = { id: number; name: string; role: string; rate: number; hrs: number[] };
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DEFAULT_SHIFTS: ShiftRow[] = [
  { id: 1, name: 'Maya Chen', role: 'Line Cook', rate: 21, hrs: [8, 8, 0, 8, 8, 8, 0] },
  { id: 2, name: 'Carlos Ruiz', role: 'Prep / Line', rate: 19, hrs: [0, 6, 8, 8, 8, 8, 6] },
  { id: 3, name: 'Jordan Lee', role: 'Server', rate: 11, hrs: [0, 5, 6, 6, 7, 8, 6] },
  { id: 4, name: 'Elena Novak', role: 'Bartender', rate: 14, hrs: [0, 0, 6, 6, 8, 8, 5] },
  { id: 5, name: 'Sam Patel', role: 'Dishwasher', rate: 16, hrs: [6, 6, 6, 0, 7, 8, 6] },
];

function EmployeeScheduleBuilder() {
  const [projectedSales, setProjectedSales] = useState(18500);
  const [staff, setStaff] = useState<ShiftRow[]>(DEFAULT_SHIFTS);

  const summary = useMemo(() => {
    const rows = staff.map(s => {
      const totalHrs = s.hrs.reduce((a, b) => a + b, 0);
      const regHrs = Math.min(40, totalHrs);
      const otHrs = Math.max(0, totalHrs - 40);
      const pay = regHrs * s.rate + otHrs * s.rate * 1.5;
      return { ...s, totalHrs, otHrs, pay };
    });
    const totalHours = rows.reduce((a, r) => a + r.totalHrs, 0);
    const totalPay = rows.reduce((a, r) => a + r.pay, 0);
    const totalOt = rows.reduce((a, r) => a + r.otHrs, 0);
    const laborPct = projectedSales > 0 ? ((totalPay * 1.14) / projectedSales) * 100 : 0;
    return { rows, totalHours, totalPay, totalOt, laborPct };
  }, [staff, projectedSales]);

  return (
    <ToolShell
      title="Weekly Restaurant Employee Schedule & Labor Budget Builder (Excel CSV)"
      onReset={() => {
        setProjectedSales(18500);
        setStaff(DEFAULT_SHIFTS);
      }}
      onExportCsv={() =>
        downloadCsv(
          'weekly-restaurant-schedule',
          ['Employee', 'Role', 'Hourly Rate', ...DAYS, 'Total Hrs', 'OT Hrs', 'Gross Pay ($)'],
          summary.rows.map(r => [r.name, r.role, r.rate, ...r.hrs, r.totalHrs, r.otHrs, r.pay.toFixed(2)]),
        )
      }
    >
      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <NumberField label="Projected Weekly Sales" value={projectedSales} onChange={setProjectedSales} prefix="$" step={500} />
        <KpiTile label="Scheduled Payroll" value={fmtCurrency(summary.totalPay, 0)} sub={`${summary.totalHours} total hrs`} />
        <KpiTile label="Est. Loaded Labor %" value={fmtPercent(summary.laborPct)} sub="Includes 14% employer payroll tax" tone={summary.laborPct <= 28 ? 'good' : summary.laborPct <= 33 ? 'warn' : 'bad'} />
        <KpiTile label="Overtime Hours (>40h)" value={`${summary.totalOt} hrs`} sub={summary.totalOt > 0 ? 'Rebalance shifts to cut 1.5× pay' : 'Zero overtime scheduled'} tone={summary.totalOt === 0 ? 'good' : 'bad'} />
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#e4ddd1] mb-4">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#f7f2e8] text-[#5c3a21] uppercase tracking-wider">
            <tr>
              <th className="px-2 py-2.5">Staff</th>
              <th className="px-2 py-2.5">Role</th>
              <th className="px-2 py-2.5">$/hr</th>
              {DAYS.map(d => <th key={d} className="px-2 py-2.5 text-center">{d}</th>)}
              <th className="px-2 py-2.5 text-right">Hrs</th>
              <th className="px-2 py-2.5 text-right">Pay</th>
              <th className="px-1 py-2.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#efe8dc] bg-white">
            {summary.rows.map(r => (
              <tr key={r.id}>
                <td className="p-1.5">
                  <input value={r.name} onChange={e => setStaff(p => p.map(x => (x.id === r.id ? { ...x, name: e.target.value } : x)))} className="w-28 rounded border border-transparent px-1.5 py-1 font-bold hover:border-[#d7cfc0]" />
                </td>
                <td className="p-1.5">
                  <input value={r.role} onChange={e => setStaff(p => p.map(x => (x.id === r.id ? { ...x, role: e.target.value } : x)))} className="w-24 rounded border border-transparent px-1.5 py-1 text-[#756b60] hover:border-[#d7cfc0]" />
                </td>
                <td className="p-1.5">
                  <input type="number" value={r.rate} onChange={e => setStaff(p => p.map(x => (x.id === r.id ? { ...x, rate: parseFloat(e.target.value) || 0 } : x)))} className="w-14 rounded border border-[#e4ddd1] px-1.5 py-1 font-semibold" />
                </td>
                {r.hrs.map((h, dIdx) => (
                  <td key={dIdx} className="p-1 text-center">
                    <input
                      type="number"
                      min={0}
                      max={16}
                      step={0.5}
                      value={h}
                      onChange={e =>
                        setStaff(p =>
                          p.map(x =>
                            x.id === r.id
                              ? { ...x, hrs: x.hrs.map((v, i) => (i === dIdx ? parseFloat(e.target.value) || 0 : v)) }
                              : x,
                          ),
                        )
                      }
                      className="w-12 rounded border border-[#e4ddd1] px-1 py-1 text-center font-semibold"
                    />
                  </td>
                ))}
                <td className={`px-2 py-1.5 text-right font-bold ${r.otHrs > 0 ? 'text-red-700' : 'text-[#3f2716]'}`}>{r.totalHrs}h</td>
                <td className="px-2 py-1.5 text-right font-bold text-[#19613e]">{fmtCurrency(r.pay, 0)}</td>
                <td className="px-1 py-1.5">
                  <button type="button" onClick={() => setStaff(p => p.filter(x => x.id !== r.id))} className="p-1 text-[#756b60] hover:text-red-700" aria-label="Remove staff">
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
        onClick={() => setStaff(p => [...p, { id: Date.now(), name: 'New Team Member', role: 'Server', rate: 12, hrs: [0, 6, 6, 6, 6, 6, 0] }])}
        className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[#19613e] px-3.5 py-2 text-xs font-bold text-[#19613e]"
      >
        <Plus className="h-4 w-4" /> Add Employee Row
      </button>
    </ToolShell>
  );
}

export default function GeneratorEngine({ slug }: { slug: string }) {
  switch (slug) {
    case 'restaurant-name-generator':
      return <RestaurantNameGeneratorTool />;
    case 'how-to-respond-to-negative-restaurant-reviews':
      return <ReviewResponseGenerator />;
    case 'restaurant-business-plan-template':
      return <BusinessPlanBuilder />;
    case 'restaurant-pitch-deck-template':
      return <PitchDeckBuilder />;
    case 'restaurant-menu-template-free':
      return <MenuTemplateBuilder />;
    case 'restaurant-employee-handbook-template':
      return <EmployeeHandbookBuilder />;
    case 'restaurant-press-release-template':
      return <PressReleaseBuilder />;
    case 'restaurant-marketing-calendar-template':
      return <MarketingCalendarTool />;
    case 'food-temperature-danger-zone-chart':
      return <FoodTempDangerZoneTool />;
    case 'restaurant-employee-schedule-template-excel':
      return <EmployeeScheduleBuilder />;
    default:
      return <RestaurantNameGeneratorTool />;
  }
}
