'use client';
import { languageAlternates } from '@/i18n/routing';

import { useState } from 'react';
import Link from "@/i18n/navigation";
import {
  Check,
  ArrowRight,
  BarChart3,
  ChefHat,
  Package,
  Users,
  Shield,
  Smartphone,
  Headphones,
  Mail,
  Nfc,
} from 'lucide-react';
import '../landing.css';

const STRIPE_LINK = 'https://buy.stripe.com/9B69ASgAK5ZZ3uo8EA3Je07';
const STRIPE_YEARLY_LINK = 'https://buy.stripe.com/dRmaEW2JU4VVd4YcUQ3Je08';
const CHECKOUT_MONTHLY_HREF = '/api/stripe/checkout?interval=month';
const CHECKOUT_YEARLY_HREF = '/api/stripe/checkout?interval=year';
const PORTAL_HREF = '/api/stripe/portal';
const SUPPORT_EMAIL = 'yousifhussein1996@gmail.com';
const SUPPORT_MAILTO = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Restaurant Dom Support')}`;

const features = [
  {
    key: 'live',
    icon: Nfc,
    demoHref: '/demo-live',
    label: "01 / LIVE TABLE",
    title: "Table ordering and payment — no app needed.",
    items: [
      "NFC & QR table ordering with no app or account required",
      "Shared table bill, waiter call, Wi-Fi and table games",
      "Live floor plan and real-time kitchen display (KDS)",
      "Built-in SMS & WhatsApp loyalty opt-in and birthday promos",
    ],
  },
  {
    key: 'panel',
    icon: BarChart3,
    demoHref: '/demo/panel',
    label: "02 / POS & CRM ANALYTICS",
    title: "Your results. Finally clear.",
    items: [
      "POS CSV uploads plus automatic Live Table Order data",
      "Revenue charts, peak hours and sales trends",
      "Monthly reports, basket analysis and tips tracking",
      "Bestselling dishes and staff performance breakdown",
    ],
  },
  {
    key: 'kitchen',
    icon: ChefHat,
    demoHref: '/demo/kitchen',
    label: "03 / KITCHEN",
    title: "A great dish should make a profit too.",
    items: [
      "Recipes linked to inventory",
      "Portion cost, margin and tax in one view",
      "Allergens, dish categories and margin sorting",
      "Automatic cost updates when ingredient prices change",
    ],
  },
  {
    key: 'inventory',
    icon: Package,
    demoHref: '/demo/inventory',
    label: "04 / AI INVENTORY",
    title: "Know what you buy. And what you lose.",
    items: [
      "Telegram AI bot to log waste and deliveries in seconds",
      "Products in kg, litres, units and packs",
      "Month-end variance and shrinkage control",
      "Linked to recipe costs and purchase history",
    ],
  },
  {
    key: 'staff',
    icon: Users,
    demoHref: '/demo/staff',
    label: "05 / STAFF",
    title: "A team and schedule that add up.",
    items: [
      "Data-driven shift schedules matched to real demand",
      "4-digit PIN clock-in/out and automatic payroll hours",
      "Visual staff cards, positions and hourly/monthly rates",
      "Planned and actual labour costs in one view",
    ],
  },
];

export default function PricingPage() {
  const [billing, setBilling] = useState<'month' | 'year'>('month');
  const checkoutHref = billing === 'year' ? CHECKOUT_YEARLY_HREF : CHECKOUT_MONTHLY_HREF;
  const stripeLink = billing === 'year' ? STRIPE_YEARLY_LINK : STRIPE_LINK;

  return (
    <div className="saas-landing">
      <main>

        {/* ── HERO ── */}
        <section className="landing-hero landing-wrap" style={{ paddingTop: 80, paddingBottom: 80 }}>
          <div className="landing-hero-copy" style={{ maxWidth: 600 }}>
            <span className="landing-eyebrow">
              <span className="landing-dot" />
              {" ONE PLAN. THE COMPLETE TOOL. "}</span>
            <h1 id="pricing-h1" style={{ fontSize: 20, marginTop: 26, marginBottom: 13 }}>
              {" Restaurant Dom pricing "}</h1>
            <h2 style={{ fontSize: 'clamp(38px,4vw,58px)', lineHeight: 1.1 }}>
              {" $199 / month. "}<br />
              <span>{"2 months free yearly."}</span>
            </h2>
            <p style={{ fontSize: 16, marginTop: 22, marginBottom: 28, maxWidth: 480 }}>
              {" One plan includes all five modules: live table ordering, POS & CRM analytics, kitchen and recipes, AI inventory, and staff schedules. No hidden costs or add-ons. "}</p>

            {/* Price card */}
            <div style={{
              border: '1px solid #e4ddd1',
              borderRadius: 18,
              padding: '28px 32px',
              background: '#fff',
              maxWidth: 440,
              marginBottom: 28,
            }}>
              {/* Billing interval toggle */}
              <div
                role="group"
                aria-label="Reporting period"
                style={{
                  display: 'inline-flex',
                  gap: 6,
                  padding: 4,
                  borderRadius: 12,
                  background: '#f5f0e8',
                  marginBottom: 20,
                  width: '100%',
                  boxSizing: 'border-box',
                }}
              >
                <button
                  type="button"
                  onClick={() => setBilling('month')}
                  aria-pressed={billing === 'month'}
                  style={{
                    flex: 1,
                    border: 'none',
                    borderRadius: 9,
                    padding: '10px 12px',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: billing === 'month' ? '#fff' : 'transparent',
                    color: billing === 'month' ? '#29402e' : 'var(--muted)',
                    boxShadow: billing === 'month' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                  }}
                >
                  {" Monthly "}</button>
                <button
                  type="button"
                  onClick={() => setBilling('year')}
                  aria-pressed={billing === 'year'}
                  style={{
                    flex: 1,
                    border: 'none',
                    borderRadius: 9,
                    padding: '10px 12px',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: billing === 'year' ? '#fff' : 'transparent',
                    color: billing === 'year' ? '#29402e' : 'var(--muted)',
                    boxShadow: billing === 'year' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                  }}
                >
                  {" Yearly "}<span style={{
                    fontSize: 10,
                    fontWeight: 800,
                    padding: '2px 7px',
                    borderRadius: 999,
                    background: '#edf2e8',
                    color: 'var(--green)',
                  }}>
                    {" 2 months free "}</span>
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 6 }}>
                <span style={{ fontSize: 52, fontWeight: 850, letterSpacing: '-2px', color: 'var(--green)' }}>
                  {billing === 'year' ? '$1,990' : '$199'}
                </span>
                <span style={{ fontSize: 18, color: 'var(--muted)', fontWeight: 500 }}>
                  {billing === 'year' ? "/ year" : "/ month"}
                </span>
              </div>
              <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 20, lineHeight: 1.6 }}>
                {billing === 'year'
                  ? "Equivalent to $165.83 / month — save $398 per year (2 months free). Prices exclude applicable tax."
                  : "Monthly billing with no long-term contract. Cancel anytime. Prices exclude applicable tax."}
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
                {[
                  "Full access to 5 modules from day one",
                  "Monthly ($199) or yearly ($1,990 — 2 months free) billing",
                  "Contact support with a real person within 24 hours",
                  "Cancel anytime in the Stripe portal",
                  "Automatic renewal — no hidden fees",
                ].map(t => (
                  <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, fontWeight: 600 }}>
                    <div style={{
                      width: 20, height: 20, borderRadius: '50%',
                      background: '#edf2e8', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    }}>
                      <Check size={11} color="var(--green)" />
                    </div>
                    {t}
                  </div>
                ))}
              </div>
              <a
                href={checkoutHref}
                data-stripe-link={stripeLink}
                className="landing-button"
                style={{ width: '100%', justifyContent: 'center', padding: '16px 24px', fontSize: 14, borderRadius: 11, boxSizing: 'border-box' }}
              >
                {billing === 'year' ? "Choose yearly plan ($1,990 / year)" : "Subscribe now ($199 / month)"} <ArrowRight size={17} />
              </a>
              <p style={{ textAlign: 'center', fontSize: 10, color: 'var(--muted)', marginTop: 12 }}>
                {" Secure payment through Stripe · cancel any time "}</p>
              <p style={{ textAlign: 'center', fontSize: 11, marginTop: 10, marginBottom: 0, display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
                <a
                  href={PORTAL_HREF}
                  style={{ color: 'var(--green)', fontWeight: 700, textDecoration: 'underline' }}
                >
                  {" Manage subscription "}</a>
                <span style={{ color: '#c8bfb0' }} aria-hidden="true">·</span>
                <a
                  href={SUPPORT_MAILTO}
                  style={{ color: 'var(--green)', fontWeight: 700, textDecoration: 'underline' }}
                >
                  {" Contact support "}</a>
              </p>
            </div>

            {/* Trust badges */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
              {[
                { icon: Shield, text: "Payment through Stripe" },
                { icon: Headphones, text: "Real-person support within 24h" },
                { icon: Smartphone, text: "On every device" },
                { icon: Check, text: "No long-term contracts" },
              ].map(({ icon: Icon, text }) => (
                <span key={text} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--muted)', fontWeight: 600 }}>
                  <Icon size={13} color="var(--green)" />
                  {text}
                </span>
              ))}
            </div>
          </div>

          {/* Right side — modules list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <p style={{ fontSize: 10, fontWeight: 800, letterSpacing: '1.5px', color: 'var(--green)', textTransform: 'uppercase', marginBottom: 4 }}>
              {" What the subscription includes "}</p>
            {features.map(f => (
              <div key={f.label} style={{
                display: 'flex', alignItems: 'flex-start', gap: 14,
                padding: '18px 20px',
                border: '1px solid #e4ddd1',
                borderRadius: 14,
                background: '#fff',
              }}>
                <div style={{
                  width: 38, height: 38, borderRadius: 10,
                  background: '#edf2e8', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <f.icon size={18} color="var(--green)" />
                </div>
                <div>
                  <p style={{ fontSize: 9, fontWeight: 800, letterSpacing: '1.2px', color: 'var(--green)', textTransform: 'uppercase', marginBottom: 2 }}>
                    {f.label}
                  </p>
                  <p style={{ fontSize: 13, fontWeight: 750, color: '#3f2716', margin: '0 0 6px', letterSpacing: '-0.3px' }}>
                    {f.title}
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 12px' }}>
                    {f.items.map(item => (
                      <span key={item} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--muted)' }}>
                        <Check size={10} color="var(--green)" strokeWidth={2.5} />
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}

            {/* Human support card */}
            <div
              id="contact-support"
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 14,
                padding: '20px 20px',
                border: '1px solid #c9d8be',
                borderRadius: 14,
                background: '#f7faf4',
                marginTop: 4,
              }}
            >
              <div style={{
                width: 38, height: 38, borderRadius: 10,
                background: '#edf2e8', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                <Headphones size={18} color="var(--green)" />
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 9, fontWeight: 800, letterSpacing: '1.2px', color: 'var(--green)', textTransform: 'uppercase', marginBottom: 2 }}>
                  {" SUPPORT / REAL PERSON IN 24H "}</p>
                <p style={{ fontSize: 13, fontWeight: 750, color: '#3f2716', margin: '0 0 6px', letterSpacing: '-0.3px' }}>
                  {" Have questions? A real person replies within 24 hours. "}</p>
                <p style={{ fontSize: 11, color: 'var(--muted)', margin: '0 0 12px', lineHeight: 1.55 }}>
                  {" No bots or automated runarounds — message our team about setup, pricing, or your restaurant and a real person will reply within 24 hours. "}</p>
                <a
                  href={SUPPORT_MAILTO}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 7,
                    padding: '9px 14px',
                    borderRadius: 9,
                    background: 'var(--green)',
                    color: '#fff',
                    fontSize: 12,
                    fontWeight: 700,
                    textDecoration: 'none',
                  }}
                >
                  <Mail size={14} />
                  {" Contact support (reply within 24h) "}</a>
                <p style={{ fontSize: 11, color: 'var(--muted)', margin: '8px 0 0' }}>
                  <a href={SUPPORT_MAILTO} style={{ color: 'var(--green)', fontWeight: 600, textDecoration: 'underline' }}>
                    {SUPPORT_EMAIL}
                  </a>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── STRIP ── */}
        <div className="landing-strip">
          <div className="landing-wrap">
            <span>{"One plan. Five modules. One account."}</span>
            {features.map(f => (
              <Link key={f.label} href={f.demoHref}>
                <f.icon size={18} />
                {f.label.split(' / ')[1]}
              </Link>
            ))}
          </div>
        </div>

        {/* ── FEATURES DETAIL ── */}
        <section className="landing-section landing-wrap" aria-labelledby="features-detail-title">
          <div className="landing-section-heading">
            <span className="landing-eyebrow">{"FIVE MODULES. ONE ACCOUNT."}</span>
            <h2 id="features-detail-title">
              {" From the first receipt "}<br />
              {" to the last shift. "}</h2>
            <p>
              {" Open each module in the demo and see how everyday work with your business data could look. "}</p>
          </div>

          <div className="landing-modules">
            {features.map(f => (
              <article
                key={f.key}
                className={`landing-module landing-module-${f.key}`}
                style={f.key === 'live' ? { gridColumn: '1 / -1' } : undefined}
              >
                <div className="landing-module-copy">
                  <span className="landing-eyebrow">
                    <f.icon size={18} />
                    {f.label}
                  </span>
                  <h3>{f.title}</h3>
                  <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {f.items.map(item => (
                      <li key={item} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--muted)' }}>
                        <Check size={13} color="var(--green)" strokeWidth={2.5} style={{ flexShrink: 0 }} />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <Link href={f.demoHref} className="landing-text-link">
                    {" Try the demo "}<ArrowRight size={18} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ── FINAL CTA ── */}
        <section className="landing-final" aria-labelledby="cta-title">
          <div className="landing-wrap">
            <span className="landing-eyebrow">{"SIMPLE PRICING"}</span>
            <h2 id="cta-title">
              {" $199 per month. "}<br />
              {" Or 2 months free yearly. "}</h2>
            <p style={{ maxWidth: 480, marginInline: 'auto' }}>
              {" Full access to all five modules from day one. Choose monthly ($199) or yearly ($1,990) billing and cancel anytime. "}</p>
            <div className="landing-actions" style={{ justifyContent: 'center', marginTop: 32 }}>
              <a href={checkoutHref} data-stripe-link={stripeLink} className="landing-button">
                {billing === 'year' ? "Choose yearly plan ($1,990 / year)" : "Subscribe now ($199 / month)"} <ArrowRight size={18} />
              </a>
              <a href={SUPPORT_MAILTO} className="landing-button landing-secondary">
                <Headphones size={16} /> {" Contact support "}</a>
            </div>
            <small style={{ display: 'block', marginTop: 20, color: '#d5dfd0', fontSize: 11 }}>
              {" Secure payment via Stripe · no long-term contracts · cancel anytime "}</small>
          </div>
        </section>

      </main>

      <footer className="landing-footer landing-wrap">
        <div>
          <strong>{"Restaurant Dom"}</strong>
          <p>{"Restaurant management software."}</p>
        </div>
        <nav aria-label="Footer">
          <Link href="/demo">{"Demo"}</Link>
          <a href={SUPPORT_MAILTO}>{"Contact support"}</a>
          <Link href="/privacy-policy">{"Privacy"}</Link>
          <Link href="/terms">{"Terms"}</Link>
        </nav>
      </footer>
    </div>
  );
}
