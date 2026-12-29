'use client';

import { useState } from 'react';
import Link from 'next/link';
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
    label: '01 / STOLIK LIVE',
    title: 'Zamówienia i płatność przy stoliku — bez aplikacji.',
    items: [
      'Zamówienia ze stolika przez NFC i QR bez pobierania aplikacji',
      'Wspólny rachunek przy stoliku, przywołanie kelnera, Wi-Fi i gry',
      'Podgląd sali na żywo i tablica zamówień kuchni (KDS)',
      'Program lojalnościowy SMS i WhatsApp z ofertami urodzinowymi',
    ],
  },
  {
    key: 'panel',
    icon: BarChart3,
    demoHref: '/demo/panel',
    label: '02 / ANALITYKA POS I CRM',
    title: 'Twoje wyniki. Wreszcie czytelne.',
    items: [
      'Przesyłanie plików CSV z POS i dane ze stolików Live',
      'Wykresy przychodów, godziny szczytu i trendy sprzedaży',
      'Zestawienia miesięczne, analiza koszyka i napiwków',
      'Analiza produktów, bestsellerów i wyników zespołu',
    ],
  },
  {
    key: 'kitchen',
    icon: ChefHat,
    demoHref: '/demo/kitchen',
    label: '03 / KUCHNIA',
    title: 'Dobre danie powinno też zarabiać.',
    items: [
      'Receptury połączone z magazynem',
      'Koszt porcji, marża i podatek w jednym widoku',
      'Alergeny, kategorie dań i sortowanie po marży',
      'Automatyczna aktualizacja kosztów po zmianie ceny składnika',
    ],
  },
  {
    key: 'inventory',
    icon: Package,
    demoHref: '/demo/inventory',
    label: '04 / MAGAZYN AI',
    title: 'Wiesz, co kupujesz. I co tracisz.',
    items: [
      'Bot AI w Telegramie do szybkiego zgłaszania strat i dostaw',
      'Produkty w kg, litrach, sztukach i opakowaniach',
      'Kontrola różnic i ubytków na koniec miesiąca',
      'Powiązanie z kosztami receptur i historią zakupów',
    ],
  },
  {
    key: 'staff',
    icon: Users,
    demoHref: '/demo/staff',
    label: '05 / PERSONEL',
    title: 'Zespół i grafik, który się zgadza.',
    items: [
      'Grafik zmian oparty na danych sprzedażowych',
      'Rejestracja godzin kodem PIN (4 cyfry) i automatyczne płace',
      'Wizualne karty pracowników, stanowiska i stawki',
      'Planowany i rzeczywisty koszt pracy w jednym widoku',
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
              JEDEN PLAN. PEŁNE NARZĘDZIE.
            </span>
            <h1 id="pricing-h1" style={{ fontSize: 20, marginTop: 26, marginBottom: 13 }}>
              Cennik Restaurant Dom
            </h1>
            <h2 style={{ fontSize: 'clamp(38px,4vw,58px)', lineHeight: 1.1 }}>
              $199 / miesiąc.
              <br />
              <span>2 miesiące gratis rocznie.</span>
            </h2>
            <p style={{ fontSize: 16, marginTop: 22, marginBottom: 28, maxWidth: 480 }}>
              Jeden plan obejmuje wszystkie pięć modułów: zamówienia ze stolika Live,
              analitykę POS i CRM, kuchnię i receptury, magazyn AI oraz personel i grafik.
              Żadnych ukrytych kosztów, żadnych dodatków.
            </p>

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
                aria-label="Okres rozliczeniowy"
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
                  Miesięcznie
                </button>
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
                  Rocznie
                  <span style={{
                    fontSize: 10,
                    fontWeight: 800,
                    padding: '2px 7px',
                    borderRadius: 999,
                    background: '#edf2e8',
                    color: 'var(--green)',
                  }}>
                    2 miesiące gratis
                  </span>
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 6 }}>
                <span style={{ fontSize: 52, fontWeight: 850, letterSpacing: '-2px', color: 'var(--green)' }}>
                  {billing === 'year' ? '$1,990' : '$199'}
                </span>
                <span style={{ fontSize: 18, color: 'var(--muted)', fontWeight: 500 }}>
                  {billing === 'year' ? '/ rok' : '/ miesiąc'}
                </span>
              </div>
              <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 20, lineHeight: 1.6 }}>
                {billing === 'year'
                  ? 'Równowartość $165,83 / miesiąc — oszczędzasz $398 rocznie (2 miesiące gratis). Ceny netto (+ podatek w zależności od lokalizacji).'
                  : 'Rozliczenie miesięczne bez długoterminowej umowy. Anuluj w dowolnym momencie. Ceny netto (+ podatek w zależności od lokalizacji).'}
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
                {[
                  'Pełny dostęp do 5 modułów od pierwszego dnia',
                  'Rozliczenie miesięczne ($199) lub roczne ($1,990 — 2 miesiące gratis)',
                  'Kontakt ze wsparciem — odpowiedź od prawdziwej osoby w 24 godziny',
                  'Anuluj w dowolnym momencie w portalu Stripe',
                  'Automatyczne odnowienie — bez ukrytych opłat',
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
                {billing === 'year' ? 'Wybierz plan roczny ($1,990 / rok)' : 'Subskrybuj teraz ($199 / miesiąc)'} <ArrowRight size={17} />
              </a>
              <p style={{ textAlign: 'center', fontSize: 10, color: 'var(--muted)', marginTop: 12 }}>
                Bezpieczna płatność przez Stripe · anuluj kiedy chcesz
              </p>
              <p style={{ textAlign: 'center', fontSize: 11, marginTop: 10, marginBottom: 0, display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
                <a
                  href={PORTAL_HREF}
                  style={{ color: 'var(--green)', fontWeight: 700, textDecoration: 'underline' }}
                >
                  Zarządzaj subskrypcją
                </a>
                <span style={{ color: '#c8bfb0' }} aria-hidden="true">·</span>
                <a
                  href={SUPPORT_MAILTO}
                  style={{ color: 'var(--green)', fontWeight: 700, textDecoration: 'underline' }}
                >
                  Kontakt ze wsparciem
                </a>
              </p>
            </div>

            {/* Trust badges */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
              {[
                { icon: Shield, text: 'Płatność przez Stripe' },
                { icon: Headphones, text: 'Wsparcie prawdziwej osoby w 24 godz.' },
                { icon: Smartphone, text: 'Na każdym urządzeniu' },
                { icon: Check, text: 'Bez umów długoterminowych' },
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
              Co zawiera subskrypcja
            </p>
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
                  WSPARCIE / PRAWDZIWA OSOBA W 24H
                </p>
                <p style={{ fontSize: 13, fontWeight: 750, color: '#3f2716', margin: '0 0 6px', letterSpacing: '-0.3px' }}>
                  Masz pytania? Odpowie prawdziwa osoba w ciągu 24 godzin.
                </p>
                <p style={{ fontSize: 11, color: 'var(--muted)', margin: '0 0 12px', lineHeight: 1.55 }}>
                  Bez botów i automatów — napisz do naszego zespołu o wdrożenie, cennik lub pomoc z restauracją, a prawdziwa osoba odpowie w ciągu 24 godzin.
                </p>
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
                  Napisz do wsparcia (odpowiedź w 24h)
                </a>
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
            <span>Jeden plan. Pięć modułów. Jedno konto.</span>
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
            <span className="landing-eyebrow">PIĘĆ MODUŁÓW. JEDNO KONTO.</span>
            <h2 id="features-detail-title">
              Od pierwszego paragonu
              <br />
              do ostatniej zmiany.
            </h2>
            <p>
              Otwórz każdy moduł w demo i sprawdź, jak może wyglądać codzienna
              praca z danymi Twojego lokalu.
            </p>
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
                    Wypróbuj w demo
                    <ArrowRight size={18} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ── FINAL CTA ── */}
        <section className="landing-final" aria-labelledby="cta-title">
          <div className="landing-wrap">
            <span className="landing-eyebrow">PROSTY CENNIK</span>
            <h2 id="cta-title">
              $199 miesięcznie.
              <br />
              Lub 2 miesiące gratis rocznie.
            </h2>
            <p style={{ maxWidth: 480, marginInline: 'auto' }}>
              Pełny dostęp do wszystkich pięciu modułów od pierwszego dnia.
              Wybierz rozliczenie miesięczne ($199) lub roczne ($1,990) i anuluj kiedy chcesz.
            </p>
            <div className="landing-actions" style={{ justifyContent: 'center', marginTop: 32 }}>
              <a href={checkoutHref} data-stripe-link={stripeLink} className="landing-button">
                {billing === 'year' ? 'Wybierz plan roczny ($1,990 / rok)' : 'Subskrybuj teraz ($199 / miesiąc)'} <ArrowRight size={18} />
              </a>
              <a href={SUPPORT_MAILTO} className="landing-button landing-secondary">
                <Headphones size={16} /> Kontakt ze wsparciem
              </a>
            </div>
            <small style={{ display: 'block', marginTop: 20, color: '#d5dfd0', fontSize: 11 }}>
              Bezpieczna płatność przez Stripe · bez umów długoterminowych · anuluj kiedy chcesz
            </small>
          </div>
        </section>

      </main>

      <footer className="landing-footer landing-wrap">
        <div>
          <strong>jedzenie warszawa</strong>
          <p>Oprogramowanie do zarządzania gastronomią w Polsce.</p>
        </div>
        <nav aria-label="Stopka">
          <Link href="/demo">Demo</Link>
          <a href={SUPPORT_MAILTO}>Kontakt ze wsparciem</a>
          <Link href="/privacy-policy">Prywatność</Link>
          <Link href="/terms">Regulamin</Link>
        </nav>
      </footer>
    </div>
  );
}
