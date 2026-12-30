import Link from "@/i18n/navigation";
import {
  ArrowRight,
  BarChart3,
  BellRing,
  Bot,
  Cake,
  CalendarDays,
  Check,
  ChefHat,
  ChevronDown,
  Clock,
  CreditCard,
  Gamepad2,
  Gift,
  KeyRound,
  Layers,
  MessageSquareText,
  Nfc,
  Package,
  Send,
  ShieldAlert,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  TrendingUp,
  Users,
  Wifi,
} from "lucide-react";
import LandingCharts from "./LandingCharts";
import FooterToolsDirectory from "@/components/tools/FooterToolsDirectory";

import "./landing.css";

const pillarLinks = [
  {
    id: "live-order",
    icon: Nfc,
    label: "Live Table Order",
    detail: "NFC order-at-table, no app",
  },
  {
    id: "marketing",
    icon: MessageSquareText,
    label: "SMS & WhatsApp",
    detail: "Automated guest campaigns",
  },
  {
    id: "crm",
    icon: BarChart3,
    label: "CRM & POS Analytics",
    detail: "Deep sales & guest insights",
  },
  {
    id: "staff",
    icon: Users,
    label: "Staff & Scheduling",
    detail: "Demand-matched shifts & PIN",
  },
  {
    id: "inventory",
    icon: Package,
    label: "AI Inventory & Kitchen",
    detail: "Telegram AI stock & recipe margins",
  },
];

const marketingStats = [
  {
    value: "15%",
    title: "Only 15% of restaurants",
    text: "Almost every restaurant posts on social media, yet only 15% use SMS or WhatsApp marketing — massive untapped advantage.",
  },
  {
    value: "85%",
    title: "Prefer text messages",
    text: "85% of customers prefer receiving a text over a phone call or email — personal, instant, and welcome.",
  },
  {
    value: "64%",
    title: "Recommend texting brands",
    text: "64% of consumers believe businesses that text value their time and say they would recommend them to others.",
  },
  {
    value: "+125%",
    title: "Profit lift (Harvard)",
    text: "Harvard research shows that increasing repeat guest visits by just 5% can boost profits by up to 125%.",
  },
  {
    value: "25×",
    title: "$25 per $1 spent",
    text: "Each text costs cents and averages $25 back for every $1 spent — outperforming social media in speed, visibility, and conversion.",
  },
];

const crmMetrics = [
  { label: "Avg. Table Time", value: "54 min" },
  { label: "Avg. Prep Time", value: "11 min" },
  { label: "Avg. Ticket Time", value: "14 min" },
  { label: "Peak Hours & Days", value: "Sat · 19:00–21:30" },
  { label: "Attachment Rate", value: "68%" },
  { label: "Tips Rate", value: "13.8%" },
];

const crmChecklist = [
  "Gross revenue & total tax collected",
  "Bestsellers by revenue & quantity",
  "Basket analysis & guest behavior",
  "Staff performance and tips",
];

export const landingFaqs = [
  {
    q: "Do guests need to download an app to order at the table?",
    a: "No. Guests simply tap their phone on the table's NFC tag and the menu opens instantly in their browser — no app, no account. Multiple guests at the same table can add items to one shared bill and pay by card, Apple Pay, or Google Pay.",
  },
  {
    q: "How does Restaurant Dom build my SMS and WhatsApp list?",
    a: "Right on the table ordering screen, you show an incentive like a free dessert on the next visit or 10% off today's bill. Guests enter their phone number and birthday, letting you send 1-click promos on slow nights and automated birthday offers.",
  },
  {
    q: "Can it analyze data from my existing POS system?",
    a: "Yes. Restaurant Dom stores all Live Table Order data and analyzes exports from your existing POS — uncovering peak hours, bestsellers, basket analysis, attachment rates, tip rates, and staff performance that POS systems don't provide on their own.",
  },
  {
    q: "How do data-driven scheduling and the 4-digit PIN hours app work?",
    a: "Using real historical demand, Restaurant Dom builds shift templates matched to actual rushes — helping restaurants lower labor from 34% toward 28%. Employees punch in and out with a 4-digit PIN so exact hours are logged automatically with no paid time for late arrivals.",
  },
  {
    q: "How do the Telegram AI bot and kitchen margin links work together?",
    a: "Staff send a quick Telegram message to log waste or deliveries, and the AI agent updates stock automatically. At month-end you compare POS + Live sales against physical usage to spot shrinkage, while every linked kitchen recipe recalculates portion cost and margin from live inventory prices.",
  },
  {
    q: "Can I test Restaurant Dom before choosing a plan?",
    a: "Yes. You can test both Live Table Order and the full restaurant workspace (CRM/POS analytics, staff, inventory, and kitchen) in our free interactive demo — no sign-up required.",
  },
];

function Actions({ light = false }: { light?: boolean }) {
  return (
    <div className="landing-actions">
      <Link
        href="/pricing"
        className={"landing-button " + (light ? "landing-button-light" : "")}
      >
        {" Choose a subscription "}<ArrowRight size={18} />
      </Link>
      <Link
        href="/demo"
        className={
          "landing-button landing-secondary " +
          (light ? "landing-secondary-light" : "")
        }
      >
        {" Open the free demo "}<ArrowRight size={18} />
      </Link>
    </div>
  );
}

export default function B2BLandingClient() {
  return (
    <div className="saas-landing rd-landing">
      <main>
        {/* ── 01. HERO ── */}
        <section
          className="rd-hero landing-wrap"
          aria-labelledby="landing-h1"
        >
          <div className="rd-hero-copy">
            <span className="landing-eyebrow">
              <span className="landing-dot" /> {" THE OPERATING SYSTEM FOR MODERN RESTAURANTS "}</span>
            <h1 id="landing-h1" className="rd-hero-title">
              <span>{"All in one"}</span> {" restaurant management software "}</h1>
            <nav
              className="rd-hero-pillars-wrap"
              aria-label="Five pillars in one platform"
            >
              <span className="rd-hero-pillars-label">
                {" Five pillars in one platform "}</span>
              <div className="rd-hero-pillars">
                {pillarLinks.map((item) => (
                  <Link
                    key={item.id}
                    href={"#" + item.id}
                    className="rd-pillar-tile"
                  >
                    <span className="rd-pillar-tile-icon" aria-hidden="true">
                      <item.icon size={16} />
                    </span>
                    <span className="rd-pillar-tile-body">
                      <strong>{item.label}</strong>
                      <span>{item.detail}</span>
                    </span>
                    <ArrowRight
                      size={14}
                      className="rd-pillar-tile-arrow"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            </nav>
            <Actions />
            <div className="landing-hero-notes">
              <span>
                <Check size={15} /> {" No app for guests "}</span>
              <span>
                <Check size={15} /> {" Works with your POS "}</span>
              <span>
                <Check size={15} /> {" Interactive demo, no login "}</span>
            </div>
          </div>

          <div className="rd-hero-stage">
            <div className="rd-hero-chart-frame rd-hero-video-frame">
              <video
                className="rd-hero-video"
                src="/videos/sales-dashboard.mp4"
                poster="/videos/sales-dashboard-poster.jpg"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-label="Sales dashboard walkthrough: adding a POS file, analysis and revenue charts"
              />
            </div>

            <div className="rd-hero-float-row">
              <div className="rd-float-card rd-float-green">
                <span className="rd-float-icon">
                  <TrendingUp size={18} />
                </span>
                <div>
                  <small>{"Labor Cost"}</small>
                  <strong>{"34% → 28%"}</strong>
                  <span>{"Save $6 per $100 spent"}</span>
                </div>
              </div>
              <div className="rd-float-card rd-float-amber">
                <span className="rd-float-icon">
                  <MessageSquareText size={18} />
                </span>
                <div>
                  <small>{"SMS / WhatsApp ROI"}</small>
                  <strong>{"25× ROI"}</strong>
                  <span>{"$25 return per $1 spent"}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── FEATURE 1A: LIVE TABLE ORDER (NFC) ── */}
        <section
          id="features"
          className="rd-section rd-section-surface"
          aria-labelledby="live-order-title"
        >
          <div id="live-order" className="landing-wrap rd-split-feature">
            <div className="rd-feature-copy">
              <span className="landing-eyebrow">
                <Nfc size={16} /> {" 01A / LIVE TABLE ORDER · NFC TAG "}</span>
              <h2 id="live-order-title">
                {" Your waiter can't be at every table at once. This little NFC tag can. "}</h2>
              <p className="rd-feature-lead">
                {" Two guests sit down at Table 5 and tap their phone on a tiny NFC chip. No app, no account. They order right from the table — one tap from your staff and the kitchen is cooking. "}</p>

              <div className="rd-timeline">
                <div className="rd-timeline-item">
                  <span className="rd-timeline-icon">
                    <Smartphone size={18} />
                  </span>
                  <div>
                    <h3>{"Tap & Order Instantly"}</h3>
                    <p>
                      {" No app, no account. Guests open the menu with a single NFC tap, and one tap from staff sends it straight to the kitchen. "}</p>
                  </div>
                </div>
                <div className="rd-timeline-item">
                  <span className="rd-timeline-icon">
                    <Users size={18} />
                  </span>
                  <div>
                    <h3>{"Same Table, Same Bill"}</h3>
                    <p>
                      {" One more drink? Guest two adds it from a second phone — same table, same shared bill in real time. "}</p>
                  </div>
                </div>
                <div className="rd-timeline-item">
                  <span className="rd-timeline-icon">
                    <Gamepad2 size={18} />
                  </span>
                  <div>
                    <h3>{"Wi-Fi, Table Games & Waiter Call"}</h3>
                    <p>
                      {" While waiting, guests get the Wi-Fi password and play games solo, against their table, or against the whole restaurant. Need anything? Call the waiter from the phone — staff see the exact table. "}</p>
                  </div>
                </div>
                <div className="rd-timeline-item">
                  <span className="rd-timeline-icon">
                    <CreditCard size={18} />
                  </span>
                  <div>
                    <h3>{"Pay Right at the Table"}</h3>
                    <p>
                      {" When they're done, they request the bill and pay by card, Apple Pay, or Google Pay. One tag per table, and your staff see the entire room at a glance. "}</p>
                  </div>
                </div>
              </div>

              <Link href="/demo-live" className="landing-text-link rd-cta-link">
                {" Open Interactive Live Order Demo "}<ArrowRight size={18} />
              </Link>
            </div>

            <div className="rd-nfc-showcase">
              <div className="rd-phone-mockup">
                <div className="rd-phone-notch" />
                <div className="rd-phone-head">
                  <span className="rd-badge-live">
                    <Nfc size={13} /> {" Table 5 "}</span>
                  <small>{"Connected via NFC · No App"}</small>
                </div>

                <div className="rd-phone-card">
                  <div className="rd-phone-card-top">
                    <strong>{"Shared Table Order"}</strong>
                    <span className="rd-status-cooking">{"Kitchen cooking"}</span>
                  </div>
                  <div className="rd-order-line">
                    <span>{"Phone 1 · Pistachio Ramen"}</span>
                    <strong>$18</strong>
                  </div>
                  <div className="rd-order-line">
                    <span>{"Phone 1 · Pork Gyoza"}</span>
                    <strong>$11</strong>
                  </div>
                  <div className="rd-order-line rd-order-line-new">
                    <div>
                      <span>{"Phone 2 · +1 Martini Fiero Spritz"}</span>
                      <small>{"Added from 2nd phone"}</small>
                    </div>
                    <strong>$12</strong>
                  </div>
                </div>

                <div className="rd-phone-perks">
                  <div className="rd-perk-chip">
                    <Wifi size={14} /> {" Wi-Fi: DomGuest24 "}</div>
                  <div className="rd-perk-chip rd-perk-gold">
                    <Gamepad2 size={14} /> {" Table Games · #2 in Room "}</div>
                  <div className="rd-perk-chip rd-perk-alert">
                    <BellRing size={14} /> {" Call Waiter "}</div>
                </div>

                <div className="rd-phone-pay">
                  <span>{"Pay at Table"}</span>
                  <div className="rd-pay-badges">
                    <span>{"Card"}</span>
                    <span>Apple Pay</span>
                    <span>Google Pay</span>
                  </div>
                </div>
              </div>

              <div className="rd-floor-card">
                <div className="rd-floor-head">
                  <strong>{"Live Floor Overview"}</strong>
                  <span>{"Whole room at a glance"}</span>
                </div>
                <div className="rd-floor-grid">
                  <div className="rd-table-tile rd-tile-active">
                    <span className="rd-tile-dot" />
                    <strong>{"T1 · Ordered"}</strong>
                  </div>
                  <div className="rd-table-tile rd-tile-bill">
                    <span className="rd-tile-dot" />
                    <strong>{"T3 · Bill Requested"}</strong>
                  </div>
                  <div className="rd-table-tile rd-tile-call">
                    <span className="rd-tile-dot" />
                    <strong>{"T5 · Waiter Called"}</strong>
                  </div>
                  <div className="rd-table-tile rd-tile-open">
                    <span className="rd-tile-dot" />
                    <strong>{"T7 · Open"}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── FEATURE 1B: SMS / WHATSAPP MARKETING ── */}
        <section
          id="marketing"
          className="rd-section rd-section-dark"
          aria-labelledby="marketing-title"
        >
          <div className="landing-wrap">
            <div className="rd-marketing-top">
              <div className="rd-marketing-copy">
                <span className="landing-eyebrow rd-eyebrow-light">
                  <MessageSquareText size={16} /> {" 01B / SMS & WHATSAPP MARKETING "}</span>
                <h2 id="marketing-title">
                  {" Turn every table tap into a texting list that fills empty tables. "}</h2>
                <p>
                  {" On the exact same order screen, display an offer like \"Free dessert on your next visit\" or \"10% off today's bill\" so guests happily share their phone number and birthday. Collect hundreds of numbers — and when tables are empty, send a 1-click blast to your list or automated birthday wishes inviting them to host their birthday night with you. "}</p>
              </div>

              <div className="rd-marketing-flow">
                <div className="rd-optin-card">
                  <div className="rd-optin-head">
                    <Gift size={18} />
                    <span>{"Guest Screen · Table 5"}</span>
                  </div>
                  <h3>{"Free dessert on your next visit"}</h3>
                  <p>
                    {" Or 10% off today's bill — enter your phone number & birthday. "}</p>
                  <div className="rd-fake-inputs">
                    <div>
                      <small>{"Phone number"}</small>
                      <span>+1 (555) 234-8910</span>
                    </div>
                    <div>
                      <small>{"Birthday"}</small>
                      <span>14 Oct</span>
                    </div>
                  </div>
                  <span className="rd-optin-btn">{"Claim Offer"}</span>
                </div>

                <div className="rd-campaign-card">
                  <div className="rd-campaign-head">
                    <span>
                      <Send size={15} /> {" 1-Click Campaign "}</span>
                    <span className="rd-campaign-pill">{"482 numbers collected"}</span>
                  </div>
                  <div className="rd-sms-bubble">
                    <strong>{"Quiet Tuesday? Blast your entire list"}</strong>
                    <p>
                      {" \"Hey Alex! Tonight only: 2-for-1 craft cocktails at your table. Tap to book or drop in before 8 PM!\" "}</p>
                  </div>
                  <div className="rd-sms-bubble rd-sms-birthday">
                    <strong>
                      <Cake size={14} /> {" Automated Birthday "}</strong>
                    <p>
                      {" \"Happy Birthday! Host your birthday night with us — dessert for the whole table is on the house.\" "}</p>
                  </div>
                  <div className="rd-campaign-foot">
                    <Check size={14} /> {" Track open rates & click-through rates live "}</div>
                </div>
              </div>
            </div>

            <div className="rd-stats-header">
              <h3>
                {" Why SMS & WhatsApp crush social media for restaurants "}</h3>
            </div>
            <div className="rd-stats-grid">
              {marketingStats.map((stat) => (
                <article className="rd-stat-card" key={stat.value}>
                  <strong>{stat.value}</strong>
                  <h4>{stat.title}</h4>
                  <p>{stat.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── FEATURE 2: RESTAURANT CRM / DASHBOARD ── */}
        <section
          id="crm"
          className="rd-section landing-wrap"
          aria-labelledby="crm-title"
        >
          <div className="rd-split-feature rd-split-crm">
            <div className="rd-feature-copy">
              <span className="landing-eyebrow">
                <BarChart3 size={16} /> {" 02 / RESTAURANT CRM & POS DASHBOARD "}</span>
              <h2 id="crm-title">
                {" Every table tap and POS receipt. Insights your POS system never gives you. "}</h2>
              <p className="rd-feature-lead">
                {" Every transaction and guest behavior from Live Table Order is stored automatically — and your existing POS data is analyzed into deep operational intelligence for staff training, menu engineering, pricing, and scheduling. "}</p>

              <ul className="rd-checklist">
                {crmChecklist.map((item) => (
                  <li key={item}>
                    <Check size={16} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <Link href="/demo/panel" className="landing-text-link rd-cta-link">
                {" Explore the CRM & POS Demo "}<ArrowRight size={18} />
              </Link>
            </div>

            <div className="rd-crm-board">
              <div className="rd-crm-chart-wrap">
                <LandingCharts compact />
              </div>
              <div className="rd-kpi-grid">
                {crmMetrics.map((m) => (
                  <div className="rd-kpi-tile" key={m.label}>
                    <small>{m.label}</small>
                    <strong>{m.value}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── FEATURE 3: STAFF MANAGEMENT ── */}
        <section
          id="staff"
          className="rd-section rd-section-tinted"
          aria-labelledby="staff-title"
        >
          <div className="landing-wrap">
            <div className="rd-section-intro">
              <span className="landing-eyebrow">
                <Users size={16} /> {" 03 / STAFF MANAGEMENT "}</span>
              <h2 id="staff-title">{"Gastronomy is a science, not a guessing game."}</h2>
              <p>
                {" For every $100 a customer spends, $34 goes toward hourly wages. Instead of rolling over the same schedule every week, Restaurant Dom matches every shift hour to real historical POS demand — bringing labor from 34% down to 28% and saving $6 per $100. "}</p>
            </div>

            <div className="rd-staff-bento">
              {/* Data-Driven Scheduling */}
              <article className="rd-bento-card rd-bento-wide">
                <div className="rd-bento-head">
                  <CalendarDays size={20} />
                  <h3>{"Data-Driven Scheduling"}</h3>
                </div>
                <p>
                  {" Stop putting all 8 waiters and 3 cooks on 12:00–00:00 every Saturday. Restaurant Dom builds a demand-matched template across cross-trained stations — assign employees manually or automatically. "}</p>

                <div className="rd-schedule-compare">
                  <div className="rd-sched-row rd-sched-old">
                    <div className="rd-sched-meta">
                      <strong>{"Old way (guessing)"}</strong>
                      <span className="rd-tag-bad">{"34% labor cost"}</span>
                    </div>
                    <small>{"Sat: all 8 waiters + 3 cooks · 12:00–00:00"}</small>
                    <div className="rd-bar-track">
                      <span className="rd-bar-fill-bad" />
                    </div>
                  </div>

                  <div className="rd-sched-row rd-sched-new">
                    <div className="rd-sched-meta">
                      <strong>{"Restaurant Dom (demand-matched)"}</strong>
                      <span className="rd-tag-good">
                        {" 28% · Save $6 / $100 "}</span>
                    </div>
                    <small>
                      {" Staggered shifts: 12:00–16:00, 17:00–23:00 · Cross-trained "}</small>
                    <div className="rd-bar-waves">
                      <span style={{ height: "42%" }} />
                      <span style={{ height: "68%" }} />
                      <span style={{ height: "55%" }} />
                      <span style={{ height: "92%" }} />
                      <span style={{ height: "100%" }} />
                      <span style={{ height: "78%" }} />
                      <span style={{ height: "46%" }} />
                    </div>
                  </div>
                </div>
              </article>

              {/* 4-Digit PIN Hours Calculator */}
              <article className="rd-bento-card">
                <div className="rd-bento-head">
                  <KeyRound size={20} />
                  <h3>{"4-Digit PIN Hours Calculator"}</h3>
                </div>
                <p>
                  {" Staff arrive and type their 4-digit PIN — the clock starts. Finish the shift, type it again — hours calculate automatically on your dashboard. Zero wasted hours, zero paid time for late arrivals. "}</p>

                <div className="rd-pin-widget">
                  <small>{"Enter 4-digit staff PIN"}</small>
                  <div className="rd-pin-dots" aria-hidden="true">
                    <span>4</span>
                    <span>8</span>
                    <span>2</span>
                    <span>9</span>
                  </div>
                  <div className="rd-pin-status">
                    <Clock size={14} /> {" Shift active · 07h 42m "}</div>
                  <span className="rd-pin-sync">
                    <Check size={13} /> {" Synced automatically to payroll "}</span>
                </div>
              </article>

              {/* Visual Staff Cards */}
              <article className="rd-bento-card">
                <div className="rd-bento-head">
                  <Layers size={20} />
                  <h3>{"Visual Staff Cards (No Spreadsheets)"}</h3>
                </div>
                <p>
                  {" Ditch clunky spreadsheets. Every team member's role, rate, cross-trained stations, and shifts live in clean, effortless visual cards. "}</p>

                <div className="rd-staff-cards">
                  <div className="rd-staff-mini">
                    <span className="rd-avatar">
                      <Users size={16} />
                    </span>
                    <div>
                      <strong>{"Alex Morgan"}</strong>
                      <small>{"Floor + Bar · 38 h / wk"}</small>
                    </div>
                    <span className="rd-rate-pill">$18 / h</span>
                  </div>
                  <div className="rd-staff-mini">
                    <span className="rd-avatar rd-avatar-alt">
                      <ChefHat size={16} />
                    </span>
                    <div>
                      <strong>{"Jordan Blake"}</strong>
                      <small>{"Kitchen · 40 h / wk"}</small>
                    </div>
                    <span className="rd-rate-pill">$22 / h</span>
                  </div>
                </div>
              </article>
            </div>

            <div className="rd-section-footer-cta">
              <Link href="/demo/staff" className="landing-text-link rd-cta-link">
                {" See Scheduling & Payroll Demo "}<ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </section>

        {/* ── FEATURE 4 & 5: INVENTORY (TELEGRAM AI) & KITCHEN (RECIPES & MARGINS) ── */}
        <section
          id="inventory"
          className="rd-section landing-wrap"
          aria-labelledby="inventory-title"
        >
          <div className="rd-ops-grid">
            {/* Inventory & Telegram Bot */}
            <article className="rd-ops-panel">
              <span className="landing-eyebrow">
                <Bot size={16} /> {" 04 / AI INVENTORY MANAGEMENT "}</span>
              <h2 id="inventory-title">
                {" Message Telegram. Our AI agent updates inventory and pinpoints every leak. "}</h2>
              <p>
                {" Cook made a mistake or an item spoiled? Just send a quick message in Telegram — like \"5 oranges spoiled\" or \"I ordered 2 kg Napa cabbage.\" The AI agent matches your inventory and logs waste or orders automatically. "}</p>

              <div className="rd-telegram-mock">
                <div className="rd-tg-header">
                  <span className="rd-tg-avatar">
                    <Bot size={16} />
                  </span>
                  <strong>{"Telegram Inventory AI Bot"}</strong>
                  <span className="rd-tg-online">AI</span>
                </div>
                <div className="rd-tg-messages">
                  <div className="rd-tg-msg rd-tg-user">
                    {" 5 oranges spoiled "}</div>
                  <div className="rd-tg-msg rd-tg-bot">
                    <Check size={14} /> {" Logged waste: −5 pcs Oranges. Stock updated & added to monthly loss report. "}</div>
                  <div className="rd-tg-msg rd-tg-user">
                    {" I ordered 2 kg Napa cabbage "}</div>
                  <div className="rd-tg-msg rd-tg-bot">
                    <Check size={14} /> {" Logged order: +2 kg Napa Cabbage. Added to purchase history. "}</div>
                </div>
              </div>

              <div className="rd-variance-card">
                <div className="rd-variance-head">
                  <ShieldAlert size={18} />
                  <h3>{"Month-End Variance & Shrinkage Control"}</h3>
                </div>
                <p>
                  {" At month-end, compare what your POS and Live Table Order say you sold against what physical inventory says actually left the building. Pinpoint theft, unrecorded spoilage, or over-portioning — all in clean visual cards instead of spreadsheets. "}</p>
                <div className="rd-variance-bars">
                  <div>
                    <span>{"POS + Live Sales (Expected)"}</span>
                    <strong>18.6 kg</strong>
                  </div>
                  <div>
                    <span>{"Physical Inventory Used"}</span>
                    <strong>20.0 kg</strong>
                  </div>
                </div>
                <div className="rd-variance-alert">
                  {" Variance detected: −1.4 kg (check over-portioning / unrecorded waste) "}</div>
              </div>

              <Link
                href="/demo/inventory"
                className="landing-text-link rd-cta-link"
              >
                {" Explore Inventory Demo "}<ArrowRight size={18} />
              </Link>
            </article>

            {/* Kitchen Management */}
            <article id="kitchen" className="rd-ops-panel">
              <span className="landing-eyebrow">
                <ChefHat size={16} /> {" 05 / KITCHEN & RECIPE MANAGEMENT "}</span>
              <h2>
                {" End recipe spreadsheet chaos. Every dish knows its exact margin. "}</h2>
              <p>
                {" Managing kitchen recipes, descriptions, and ingredient notes in Excel turns your kitchen into chaos — and every menu tweak risks costly mistakes. In Restaurant Dom, set your menu once, link each portion recipe to your Inventory items, and watch every dish's margin calculate automatically. Sort by category, bestseller, or highest margin. "}</p>

              <div className="rd-kitchen-mock">
                <div className="rd-kitchen-sort">
                  <span>
                    <SlidersHorizontal size={13} /> {" Sort by: "}</span>
                  <span className="rd-sort-pill rd-sort-active">
                    {" Highest Margin "}</span>
                  <span className="rd-sort-pill">{"Bestsellers"}</span>
                  <span className="rd-sort-pill">{"Category"}</span>
                </div>

                <div className="rd-recipe-card">
                  <div className="rd-recipe-top">
                    <div>
                      <h4>{"Pistachio Ramen"}</h4>
                      <span className="landing-pill">
                        <Sparkles size={11} /> {" Linked to Inventory · Auto-Margin "}</span>
                    </div>
                    <ChefHat size={20} />
                  </div>

                  <div className="landing-recipe-numbers">
                    <div>
                      <small>{"Selling price"}</small>
                      <strong>{"$18.00"}</strong>
                    </div>
                    <div>
                      <small>{"Portion cost"}</small>
                      <strong>{"$4.14"}</strong>
                    </div>
                    <div>
                      <small>{"Margin"}</small>
                      <strong className="rd-margin-accent">{"77.0%"}</strong>
                    </div>
                  </div>

                  <div className="landing-cost-track">
                    <span style={{ width: "23%" }} />
                  </div>

                  <div className="rd-ingredients-list">
                    <div className="landing-mini-row">
                      <span>{"Ramen noodles · 160 g (from inventory)"}</span>
                      <strong>$1.10</strong>
                    </div>
                    <div className="landing-mini-row">
                      <span>{"Pistachio tare & broth · 280 ml"}</span>
                      <strong>$2.14</strong>
                    </div>
                    <div className="landing-mini-row">
                      <span>{"Toppings & herbs · 65 g"}</span>
                      <strong>$0.90</strong>
                    </div>
                  </div>

                  <div className="rd-kitchen-sync-note">
                    <Check size={15} />
                    <span>
                      {" Update any inventory price → every linked dish margin recalculates instantly "}</span>
                  </div>
                </div>
              </div>

              <Link
                href="/demo/kitchen"
                className="landing-text-link rd-cta-link"
              >
                {" Explore Kitchen & Recipes Demo "}<ArrowRight size={18} />
              </Link>
            </article>
          </div>
        </section>

        {/* ── HOW IT ALL CONNECTS ── */}
        <section
          id="how-it-works"
          className="rd-section rd-section-tinted"
          aria-labelledby="steps-title"
        >
          <div className="landing-wrap">
            <div className="landing-section-heading">
              <span className="landing-eyebrow">
                {" HOW IT ALL CONNECTS "}</span>
              <h2 id="steps-title">
                {" From the first table tap "}<br />
                {" to your bottom line at month-end. "}</h2>
            </div>
            <div className="landing-steps">
              {[
                {
                  icon: Nfc,
                  n: "01",
                  title: "Place NFC tags & connect POS",
                  text: "Place one NFC tag on each table and connect your POS exports. Your digital menu, live floor plan, and analytics are ready in minutes.",
                },
                {
                  icon: Smartphone,
                  n: "02",
                  title: "Capture every order, guest & gram",
                  text: "Guests order & join your SMS/WhatsApp list, kitchen staff log waste in Telegram, and employees clock in with their 4-digit PIN.",
                },
                {
                  icon: TrendingUp,
                  n: "03",
                  title: "Run your restaurant on science",
                  text: "Cut labor from 34% to 28%, catch inventory shrinkage, protect dish margins, and fill quiet nights with one click.",
                },
              ].map((s) => (
                <article key={s.n} className="rd-step-card">
                  <div>
                    <s.icon size={23} />
                    <span>{s.n}</span>
                  </div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── FAQ ── */}
        <section
          id="faq"
          className="landing-section landing-wrap landing-faq"
          aria-labelledby="faq-title"
        >
          <div className="landing-section-heading">
            <span className="landing-eyebrow">{"BEFORE YOU START"}</span>
            <h2 id="faq-title">{"A few good questions."}</h2>
          </div>
          <div>
            {landingFaqs.map((f) => (
              <details key={f.q}>
                <summary>
                  {f.q}
                  <ChevronDown size={19} />
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ── FINAL CTA ── */}
        <section
          id="pricing"
          className="landing-final"
          aria-labelledby="cta-title"
        >
          <div className="landing-wrap">
            <span className="landing-eyebrow">
              {" READY TO RUN YOUR RESTAURANT ON DATA? "}</span>
            <h2 id="cta-title">
              {" One platform from the table "}<br />
              {" to the kitchen and back office. "}</h2>
            <p>
              {" Explore our interactive Live Table Demo and full management workspace with zero login. When you're ready, bring Restaurant Dom to every table. "}</p>
            <Actions light />
            <small>{"The demo is free and requires no login."}</small>
          </div>
        </section>
      </main>

      <FooterToolsDirectory />

      <footer className="landing-footer landing-wrap">
        <div>
          <strong>Restaurant Dom</strong>
          <p>{"All-in-one operating system for modern restaurants, cafés and bars."}</p>
        </div>
        <nav aria-label="Footer">
          <Link href="/tools">{"Tools"}</Link>
          <Link href="/demo-live">{"Live Demo"}</Link>
          <Link href="/demo">{"Demo"}</Link>
          <Link href="/pricing">{"Pricing"}</Link>
          <Link href="/pricing#contact-support">{"Contact support"}</Link>
          <Link href="/privacy-policy">{"Privacy"}</Link>
          <Link href="/terms">{"Terms"}</Link>
        </nav>
      </footer>
    </div>
  );
}
