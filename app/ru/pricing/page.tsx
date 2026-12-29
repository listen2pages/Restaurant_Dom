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
    label: "01 / LIVE-СТОЛИК",
    title: "Заказы и оплата за столиком — без приложения.",
    items: [
      "Заказы за столиком по NFC и QR без установки приложения",
      "Общий счёт на столик, вызов официанта, Wi-Fi и игры",
      "Живой план зала и экран заказов кухни в реальном времени (KDS)",
      "Встроенный SMS и WhatsApp маркетинг и акции ко дню рождения",
    ],
  },
  {
    key: 'panel',
    icon: BarChart3,
    demoHref: '/demo/panel',
    label: "02 / АНАЛИТИКА POS И CRM",
    title: "Ваши результаты. Наконец понятно.",
    items: [
      "Загрузка CSV из POS и автоматические данные Live-столиков",
      "Графики выручки, часы пик и тенденции продаж",
      "Месячные отчёты, анализ чеков и чаевых",
      "Анализ популярных блюд и эффективности персонала",
    ],
  },
  {
    key: 'kitchen',
    icon: ChefHat,
    demoHref: '/demo/kitchen',
    label: "03 / КУХНЯ",
    title: "Хорошее блюдо должно приносить прибыль.",
    items: [
      "Рецептуры, связанные со складом",
      "Себестоимость порции, маржа и налог в одном месте",
      "Аллергены, категории блюд и сортировка по марже",
      "Автоматический пересчёт при изменении цен ингредиентов",
    ],
  },
  {
    key: 'inventory',
    icon: Package,
    demoHref: '/demo/inventory',
    label: "04 / AI-СКЛАД",
    title: "Знайте, что покупаете. И что теряете.",
    items: [
      "Telegram AI-бот для быстрого учёта поставок и списаний",
      "Товары в кг, литрах, штуках и упаковках",
      "Контроль расхождений и потерь в конце месяца",
      "Связь с себестоимостью рецептур и историей закупок",
    ],
  },
  {
    key: 'staff',
    icon: Users,
    demoHref: '/demo/staff',
    label: "05 / ПЕРСОНАЛ",
    title: "Команда и график, которые сходятся.",
    items: [
      "График смен на основе реального спроса по данным POS",
      "Учёт часов по 4-значному PIN-коду и авторасчёт зарплат",
      "Визуальные карточки сотрудников, должности и ставки",
      "Плановые и фактические расходы на персонал в одном месте",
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
              {" ОДИН ТАРИФ. ВСЕ ИНСТРУМЕНТЫ. "}</span>
            <h1 id="pricing-h1" style={{ fontSize: 20, marginTop: 26, marginBottom: 13 }}>
              {" Цены Restaurant Dom "}</h1>
            <h2 style={{ fontSize: 'clamp(38px,4vw,58px)', lineHeight: 1.1 }}>
              {" $199 / месяц. "}<br />
              <span>{"2 месяца бесплатно за год."}</span>
            </h2>
            <p style={{ fontSize: 16, marginTop: 22, marginBottom: 28, maxWidth: 480 }}>
              {" Один тариф включает все пять модулей: Live-заказы за столиком, POS и CRM аналитику, кухню и рецептуры, AI-склад, персонал и график. Без скрытых расходов и дополнений. "}</p>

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
                aria-label="Отчётный период"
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
                  {" Ежемесячно "}</button>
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
                  {" Ежегодно "}<span style={{
                    fontSize: 10,
                    fontWeight: 800,
                    padding: '2px 7px',
                    borderRadius: 999,
                    background: '#edf2e8',
                    color: 'var(--green)',
                  }}>
                    {" 2 месяца бесплатно "}</span>
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 6 }}>
                <span style={{ fontSize: 52, fontWeight: 850, letterSpacing: '-2px', color: 'var(--green)' }}>
                  {billing === 'year' ? '$1,990' : '$199'}
                </span>
                <span style={{ fontSize: 18, color: 'var(--muted)', fontWeight: 500 }}>
                  {billing === 'year' ? "/ год" : "/ месяц"}
                </span>
              </div>
              <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 20, lineHeight: 1.6 }}>
                {billing === 'year'
                  ? "Эквивалент $165,83 / месяц — экономия $398 в год (2 месяца бесплатно). Цены без учёта применимого налога."
                  : "Ежемесячная оплата без долгосрочного контракта. Отмена в любой момент. Цены без учёта применимого налога."}
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
                {[
                  "Полный доступ к 5 модулям с первого дня",
                  "Ежемесячная ($199) или годовая ($1,990 — 2 месяца бесплатно) оплата",
                  "Поддержка с реальным человеком — ответ в течение 24 часов",
                  "Отмена в любой момент в портале Stripe",
                  "Автоматическое продление — без скрытых комиссий",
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
                {billing === 'year' ? "Выбрать годовой тариф ($1,990 / год)" : "Оформить подписку ($199 / месяц)"} <ArrowRight size={17} />
              </a>
              <p style={{ textAlign: 'center', fontSize: 10, color: 'var(--muted)', marginTop: 12 }}>
                {" Безопасная оплата через Stripe · отмена в любое время "}</p>
              <p style={{ textAlign: 'center', fontSize: 11, marginTop: 10, marginBottom: 0, display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
                <a
                  href={PORTAL_HREF}
                  style={{ color: 'var(--green)', fontWeight: 700, textDecoration: 'underline' }}
                >
                  {" Управление подпиской "}</a>
                <span style={{ color: '#c8bfb0' }} aria-hidden="true">·</span>
                <a
                  href={SUPPORT_MAILTO}
                  style={{ color: 'var(--green)', fontWeight: 700, textDecoration: 'underline' }}
                >
                  {" Связаться с поддержкой "}</a>
              </p>
            </div>

            {/* Trust badges */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
              {[
                { icon: Shield, text: "Оплата через Stripe" },
                { icon: Headphones, text: "Поддержка реального человека за 24 ч" },
                { icon: Smartphone, text: "На любом устройстве" },
                { icon: Check, text: "Без долгосрочных договоров" },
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
              {" Что входит в подписку "}</p>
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
                  {" ПОДДЕРЖКА / РЕАЛЬНЫЙ ЧЕЛОВЕК ЗА 24Ч "}</p>
                <p style={{ fontSize: 13, fontWeight: 750, color: '#3f2716', margin: '0 0 6px', letterSpacing: '-0.3px' }}>
                  {" Есть вопросы? Реальный человек ответит в течение 24 часов. "}</p>
                <p style={{ fontSize: 11, color: 'var(--muted)', margin: '0 0 12px', lineHeight: 1.55 }}>
                  {" Без ботов и автоответчиков — напишите нашей команде по вопросам подключения, тарифа или работы ресторана, и реальный человек ответит в течение 24 часов. "}</p>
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
                  {" Написать в поддержку (ответ за 24ч) "}</a>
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
            <span>{"Один тариф. Пять модулей. Один аккаунт."}</span>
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
            <span className="landing-eyebrow">{"ПЯТЬ МОДУЛЕЙ. ОДИН АККАУНТ."}</span>
            <h2 id="features-detail-title">
              {" От первого чека "}<br />
              {" до последней смены. "}</h2>
            <p>
              {" Откройте каждый модуль в демо и посмотрите, как может выглядеть ежедневная работа с данными вашего заведения. "}</p>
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
                    {" Попробовать демо "}<ArrowRight size={18} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ── FINAL CTA ── */}
        <section className="landing-final" aria-labelledby="cta-title">
          <div className="landing-wrap">
            <span className="landing-eyebrow">{"ПРОСТОЙ ТАРИФ"}</span>
            <h2 id="cta-title">
              {" $199 в месяц. "}<br />
              {" Или 2 месяца бесплатно за год. "}</h2>
            <p style={{ maxWidth: 480, marginInline: 'auto' }}>
              {" Полный доступ ко всем пяти модулям с первого дня. Выберите ежемесячную ($199) или годовую ($1,990) оплату и отменяйте в любой момент. "}</p>
            <div className="landing-actions" style={{ justifyContent: 'center', marginTop: 32 }}>
              <a href={checkoutHref} data-stripe-link={stripeLink} className="landing-button">
                {billing === 'year' ? "Выбрать годовой тариф ($1,990 / год)" : "Оформить подписку ($199 / месяц)"} <ArrowRight size={18} />
              </a>
              <a href={SUPPORT_MAILTO} className="landing-button landing-secondary">
                <Headphones size={16} /> {" Связаться с поддержкой "}</a>
            </div>
            <small style={{ display: 'block', marginTop: 20, color: '#d5dfd0', fontSize: 11 }}>
              {" Безопасная оплата через Stripe · без долгосрочных контрактов · отмена в любой момент "}</small>
          </div>
        </section>

      </main>

      <footer className="landing-footer landing-wrap">
        <div>
          <strong>{"Restaurant Dom"}</strong>
          <p>{"Программа для управления рестораном."}</p>
        </div>
        <nav aria-label="Подвал сайта">
          <Link href="/demo">{"Демо"}</Link>
          <a href={SUPPORT_MAILTO}>{"Связаться с поддержкой"}</a>
          <Link href="/privacy-policy">{"Конфиденциальность"}</Link>
          <Link href="/terms">{"Условия"}</Link>
        </nav>
      </footer>
    </div>
  );
}
