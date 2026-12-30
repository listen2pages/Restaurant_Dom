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
    label: "Заказы NFC",
    detail: "Заказы за столиком без приложений",
  },
  {
    id: "marketing",
    icon: MessageSquareText,
    label: "SMS и WhatsApp",
    detail: "Автоматические рассылки гостям",
  },
  {
    id: "crm",
    icon: BarChart3,
    label: "Аналитика CRM и POS",
    detail: "Глубокая аналитика продаж и гостей",
  },
  {
    id: "staff",
    icon: Users,
    label: "График и персонал",
    detail: "Смены по спросу и PIN-учёт",
  },
  {
    id: "inventory",
    icon: Package,
    label: "AI-склад и кухня",
    detail: "Telegram AI-бот и маржа рецептур",
  },
];

const marketingStats = [
  {
    value: "15%",
    title: "Только 15% ресторанов",
    text: "Почти все ведут соцсети, но только 15% используют SMS и WhatsApp — минимум конкуренции и максимум внимания.",
  },
  {
    value: "85%",
    title: "Предпочитают сообщения",
    text: "85% клиентов предпочитают текстовые сообщения звонкам и письмам — лично, быстро и без навязчивости.",
  },
  {
    value: "64%",
    title: "Рекомендуют такие бренды",
    text: "64% потребителей считают, что компании, пишущие в мессенджеры, ценят их время, и готовы их рекомендовать.",
  },
  {
    value: "+125%",
    title: "Рост прибыли (Гарвард)",
    text: "Исследования Гарварда показывают: рост повторных визитов всего на 5% способен увеличить прибыль до 125%.",
  },
  {
    value: "25×",
    title: "$25 на каждый $1",
    text: "Одно сообщение стоит копейки, а средняя отдача в общепите достигает 25× — быстрее и результативнее соцсетей.",
  },
];

const crmMetrics = [
  { label: "Ср. время за столиком", value: "54 мин" },
  { label: "Ср. время готовки", value: "11 мин" },
  { label: "Ср. время чека", value: "14 мин" },
  { label: "Пиковые часы и дни", value: "Сб · 19:00–21:30" },
  { label: "Доля допродаж", value: "68%" },
  { label: "Уровень чаевых", value: "13,8%" },
];

const crmChecklist = [
  "Валовая выручка и собранный налог",
  "Бестселлеры по выручке и количеству",
  "Анализ корзины и поведения гостей",
  "Результаты сотрудников и чаевые",
];

export const landingFaqs = [
  {
    q: "Нужно ли гостям скачивать приложение для заказа по NFC?",
    a: "Нет. Гости просто прикладывают телефон к NFC-метке на столике, и меню мгновенно открывается в браузере — без приложения и регистрации. Несколько человек за одним столиком могут добавлять позиции в общий счёт и оплачивать картой, Apple Pay или Google Pay.",
  },
  {
    q: "Как Restaurant Dom собирает базу для SMS и WhatsApp?",
    a: "Прямо на экране заказа за столиком показывается акция — например, бесплатный десерт в следующий визит или скидка 10% сегодня. Гости оставляют номер и дату рождения, а вы запускаете рассылки в пустые дни и автопоздравления.",
  },
  {
    q: "Можно ли анализировать данные из моей текущей POS-системы?",
    a: "Да. Restaurant Dom сохраняет все данные Live Table Order и анализирует выгрузки из вашей POS-системы — показывая пиковые часы, бестселлеры, анализ корзины, долю допродаж, чаевые и эффективность персонала.",
  },
  {
    q: "Как работают графики по данным и учёт часов по 4-значному PIN?",
    a: "На основе исторического спроса система формирует шаблон смен под реальные пики, помогая снизить ФОТ с 34% до 28%. Сотрудники отмечают начало и конец смены 4-значным PIN — точные часы автоматически попадают в дашборд.",
  },
  {
    q: "Как Telegram AI-бот помогает контролировать склад и маржу?",
    a: "Команда отправляет короткое сообщение в Telegram о списании или заказе, и AI-агент обновляет остатки. В конце месяца вы сверяете продажи с фактическим расходом, а каждая рецептура на кухне автоматически пересчитывает себестоимость и маржу по складским ценам.",
  },
  {
    q: "Можно ли протестировать Restaurant Dom перед подпиской?",
    a: "Да. Вы можете протестировать и Live Table Order, и всю рабочую панель (POS-аналитику, персонал, склад и кухню) в бесплатном интерактивном демо без регистрации.",
  },
];

function Actions({ light = false }: { light?: boolean }) {
  return (
    <div className="landing-actions">
      <Link
        href="/pricing"
        className={"landing-button " + (light ? "landing-button-light" : "")}
      >
        {" Выбрать подписку "}<ArrowRight size={18} />
      </Link>
      <Link
        href="/demo"
        className={
          "landing-button landing-secondary " +
          (light ? "landing-secondary-light" : "")
        }
      >
        {" Открыть бесплатное демо "}<ArrowRight size={18} />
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
              <span className="landing-dot" /> {" ОПЕРАЦИОННАЯ СИСТЕМА ДЛЯ СОВРЕМЕННЫХ РЕСТОРАНОВ "}</span>
            <h1 id="landing-h1" className="rd-hero-title">
              <span>{"Комплексная"}</span> {" программа для управления рестораном "}</h1>
            <nav
              className="rd-hero-pillars-wrap"
              aria-label="Пять модулей в одной платформе"
            >
              <span className="rd-hero-pillars-label">
                {" Пять модулей в одной платформе "}</span>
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
                <Check size={15} /> {" Без приложений для гостей "}</span>
              <span>
                <Check size={15} /> {" Работает с вашей POS "}</span>
              <span>
                <Check size={15} /> {" Интерактивное демо без входа "}</span>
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
                aria-label="Демонстрация панели продаж: загрузка файла POS, анализ и графики выручки"
              />
            </div>

            <div className="rd-hero-float-row">
              <div className="rd-float-card rd-float-green">
                <span className="rd-float-icon">
                  <TrendingUp size={18} />
                </span>
                <div>
                  <small>{"Расходы на ФОТ"}</small>
                  <strong>{"34% → 28%"}</strong>
                  <span>{"Экономия $6 с каждых $100"}</span>
                </div>
              </div>
              <div className="rd-float-card rd-float-amber">
                <span className="rd-float-icon">
                  <MessageSquareText size={18} />
                </span>
                <div>
                  <small>{"ROI SMS / WhatsApp"}</small>
                  <strong>{"25× ROI"}</strong>
                  <span>{"$25 возврата с каждого $1"}</span>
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
                <Nfc size={16} /> {" 01A / LIVE TABLE ORDER · NFC-МЕТКА "}</span>
              <h2 id="live-order-title">
                {" Официант не может быть у каждого столика одновременно. Эта маленькая NFC-метка — может. "}</h2>
              <p className="rd-feature-lead">
                {" Двое гостей садятся за столик 5 и прикладывают телефон к миниатюрной NFC-метке. Без приложения, без регистрации. Они делают заказ со столика — одно нажатие персонала, и кухня уже готовит. "}</p>

              <div className="rd-timeline">
                <div className="rd-timeline-item">
                  <span className="rd-timeline-icon">
                    <Smartphone size={18} />
                  </span>
                  <div>
                    <h3>{"Приложите телефон и закажите"}</h3>
                    <p>
                      {" Без приложений и аккаунтов. Меню открывается одним касанием NFC, а одно нажатие официанта отправляет заказ на кухню. "}</p>
                  </div>
                </div>
                <div className="rd-timeline-item">
                  <span className="rd-timeline-icon">
                    <Users size={18} />
                  </span>
                  <div>
                    <h3>{"Один столик, общий счёт"}</h3>
                    <p>
                      {" Ещё один напиток? Второй гость добавляет его со своего телефона — тот же столик, тот же общий счёт. "}</p>
                  </div>
                </div>
                <div className="rd-timeline-item">
                  <span className="rd-timeline-icon">
                    <Gamepad2 size={18} />
                  </span>
                  <div>
                    <h3>{"Wi-Fi, игры и вызов официанта"}</h3>
                    <p>
                      {" Пока ждут блюда, гости получают пароль от Wi-Fi и играют в одиночку, за своим столиком или против всего зала. Что-то нужно? Вызов официанта с телефона — персонал сразу видит номер столика. "}</p>
                  </div>
                </div>
                <div className="rd-timeline-item">
                  <span className="rd-timeline-icon">
                    <CreditCard size={18} />
                  </span>
                  <div>
                    <h3>{"Оплата прямо за столиком"}</h3>
                    <p>
                      {" Закончив ужин, гости запрашивают счёт и оплачивают картой, Apple Pay или Google Pay. Одна метка на каждом столике — и команда видит весь зал на одном экране. "}</p>
                  </div>
                </div>
              </div>

              <Link href="/demo-live" className="landing-text-link rd-cta-link">
                {" Открыть интерактивное демо Live Order "}<ArrowRight size={18} />
              </Link>
            </div>

            <div className="rd-nfc-showcase">
              <div className="rd-phone-mockup">
                <div className="rd-phone-notch" />
                <div className="rd-phone-head">
                  <span className="rd-badge-live">
                    <Nfc size={13} /> {" Столик 5 "}</span>
                  <small>{"Подключено по NFC · Без приложения"}</small>
                </div>

                <div className="rd-phone-card">
                  <div className="rd-phone-card-top">
                    <strong>{"Общий заказ столика"}</strong>
                    <span className="rd-status-cooking">{"Кухня готовит"}</span>
                  </div>
                  <div className="rd-order-line">
                    <span>{"Телефон 1 · Фисташковый рамен"}</span>
                    <strong>$18</strong>
                  </div>
                  <div className="rd-order-line">
                    <span>{"Телефон 1 · Гёдза со свининой"}</span>
                    <strong>$11</strong>
                  </div>
                  <div className="rd-order-line rd-order-line-new">
                    <div>
                      <span>{"Телефон 2 · +1 Martini Fiero Spritz"}</span>
                      <small>{"Добавлено со 2-го телефона"}</small>
                    </div>
                    <strong>$12</strong>
                  </div>
                </div>

                <div className="rd-phone-perks">
                  <div className="rd-perk-chip">
                    <Wifi size={14} /> {" Wi-Fi: DomGuest24 "}</div>
                  <div className="rd-perk-chip rd-perk-gold">
                    <Gamepad2 size={14} /> {" Игры · #2 в зале "}</div>
                  <div className="rd-perk-chip rd-perk-alert">
                    <BellRing size={14} /> {" Позвать официанта "}</div>
                </div>

                <div className="rd-phone-pay">
                  <span>{"Оплатить за столиком"}</span>
                  <div className="rd-pay-badges">
                    <span>{"Карта"}</span>
                    <span>Apple Pay</span>
                    <span>Google Pay</span>
                  </div>
                </div>
              </div>

              <div className="rd-floor-card">
                <div className="rd-floor-head">
                  <strong>{"Зал в реальном времени"}</strong>
                  <span>{"Весь зал на одном экране"}</span>
                </div>
                <div className="rd-floor-grid">
                  <div className="rd-table-tile rd-tile-active">
                    <span className="rd-tile-dot" />
                    <strong>{"Ст. 1 · Заказ"}</strong>
                  </div>
                  <div className="rd-table-tile rd-tile-bill">
                    <span className="rd-tile-dot" />
                    <strong>{"Ст. 3 · Счёт"}</strong>
                  </div>
                  <div className="rd-table-tile rd-tile-call">
                    <span className="rd-tile-dot" />
                    <strong>{"Ст. 5 · Вызов"}</strong>
                  </div>
                  <div className="rd-table-tile rd-tile-open">
                    <span className="rd-tile-dot" />
                    <strong>{"Ст. 7 · Свободен"}</strong>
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
                  <MessageSquareText size={16} /> {" 01B / SMS И WHATSAPP МАРКЕТИНГ "}</span>
                <h2 id="marketing-title">
                  {" Превратите каждое касание столика в базу контактов, которая заполняет пустые вечера. "}</h2>
                <p>
                  {" На том же экране заказа покажите акцию — например, «Бесплатный десерт в следующий визит» или «Скидка 10% на сегодняшний счёт» — чтобы гости оставляли номер телефона и день рождения. Собирайте сотни контактов, и когда зал пустует, отправляйте рассылку в один клик или автопоздравления с предложением отметить день рождения у вас. "}</p>
              </div>

              <div className="rd-marketing-flow">
                <div className="rd-optin-card">
                  <div className="rd-optin-head">
                    <Gift size={18} />
                    <span>{"Экран гостя · Столик 5"}</span>
                  </div>
                  <h3>{"Бесплатный десерт в следующий визит"}</h3>
                  <p>
                    {" Или скидка 10% на сегодняшний счёт — введите телефон и дату рождения. "}</p>
                  <div className="rd-fake-inputs">
                    <div>
                      <small>{"Номер телефона"}</small>
                      <span>+1 (555) 234-8910</span>
                    </div>
                    <div>
                      <small>{"День рождения"}</small>
                      <span>14 Oct</span>
                    </div>
                  </div>
                  <span className="rd-optin-btn">{"Получить подарок"}</span>
                </div>

                <div className="rd-campaign-card">
                  <div className="rd-campaign-head">
                    <span>
                      <Send size={15} /> {" Рассылка в 1 клик "}</span>
                    <span className="rd-campaign-pill">{"482 контакта в базе"}</span>
                  </div>
                  <div className="rd-sms-bubble">
                    <strong>{"Тихий вторник? Рассылка по всей базе"}</strong>
                    <p>
                      {" «Привет, Алекс! Только сегодня вечером 2 коктейля по цене 1. Ждём вас до 20:00!» "}</p>
                  </div>
                  <div className="rd-sms-bubble rd-sms-birthday">
                    <strong>
                      <Cake size={14} /> {" Автопоздравление "}</strong>
                    <p>
                      {" «С днём рождения! Отметьте праздник у нас — десерт для всего столика за наш счёт.» "}</p>
                  </div>
                  <div className="rd-campaign-foot">
                    <Check size={14} /> {" Отслеживайте открытия и клики в реальном времени "}</div>
                </div>
              </div>
            </div>

            <div className="rd-stats-header">
              <h3>
                {" Почему SMS и WhatsApp превосходят соцсети для ресторанов "}</h3>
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
                <BarChart3 size={16} /> {" 02 / CRM РЕСТОРАНА И POS-ДАШБОРД "}</span>
              <h2 id="crm-title">
                {" Все данные зала и POS. Аналитика, которую ваша POS-система сама не покажет. "}</h2>
              <p className="rd-feature-lead">
                {" Каждая транзакция из Live Table Order сохраняется автоматически, а данные вашей POS-системы превращаются в глубокую аналитику для обучения команды, инженерии меню, ценообразования и планирования смен. "}</p>

              <ul className="rd-checklist">
                {crmChecklist.map((item) => (
                  <li key={item}>
                    <Check size={16} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <Link href="/demo/panel" className="landing-text-link rd-cta-link">
                {" Открыть демо CRM и POS "}<ArrowRight size={18} />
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
                <Users size={16} /> {" 03 / УПРАВЛЕНИЕ ПЕРСОНАЛОМ "}</span>
              <h2 id="staff-title">{"Гастрономия — это наука, а не угадайка."}</h2>
              <p>
                {" Из каждых $100, потраченных гостем, $34 уходит на почасовую оплату труда. Вместо копирования одного графика каждую неделю Restaurant Dom подстраивает каждый час смены под реальный спрос из POS — снижая ФОТ с 34% до 28% и экономя $6 с каждых $100. "}</p>
            </div>

            <div className="rd-staff-bento">
              {/* Data-Driven Scheduling */}
              <article className="rd-bento-card rd-bento-wide">
                <div className="rd-bento-head">
                  <CalendarDays size={20} />
                  <h3>{"График на основе данных"}</h3>
                </div>
                <p>
                  {" Хватит выводить всех 8 официантов и 3 поваров с 12:00 до 00:00 в субботу. Система строит шаблон по реальным пикам спроса и кросс-тренингу — назначайте сотрудников вручную или автоматически. "}</p>

                <div className="rd-schedule-compare">
                  <div className="rd-sched-row rd-sched-old">
                    <div className="rd-sched-meta">
                      <strong>{"По-старому (наугад)"}</strong>
                      <span className="rd-tag-bad">{"34% ФОТ"}</span>
                    </div>
                    <small>{"Сб: все 8 официантов + 3 повара · 12:00–00:00"}</small>
                    <div className="rd-bar-track">
                      <span className="rd-bar-fill-bad" />
                    </div>
                  </div>

                  <div className="rd-sched-row rd-sched-new">
                    <div className="rd-sched-meta">
                      <strong>{"Restaurant Dom (по спросу)"}</strong>
                      <span className="rd-tag-good">
                        {" 28% · Экономия $6 / $100 "}</span>
                    </div>
                    <small>
                      {" Волны смен: 12:00–16:00, 17:00–23:00 · Кросс-тренинг "}</small>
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
                  <h3>{"Учёт часов по 4-значному PIN"}</h3>
                </div>
                <p>
                  {" Сотрудник приходит на смену и вводит 4-значный PIN — отсчёт пошёл. В конце смены вводит код снова — часы автоматически попадают в дашборд. Никаких лишних часов и оплаты опозданий. "}</p>

                <div className="rd-pin-widget">
                  <small>{"Введите 4-значный PIN"}</small>
                  <div className="rd-pin-dots" aria-hidden="true">
                    <span>4</span>
                    <span>8</span>
                    <span>2</span>
                    <span>9</span>
                  </div>
                  <div className="rd-pin-status">
                    <Clock size={14} /> {" Смена активна · 07ч 42м "}</div>
                  <span className="rd-pin-sync">
                    <Check size={13} /> {" Автосинхронизация с расчётом "}</span>
                </div>
              </article>

              {/* Visual Staff Cards */}
              <article className="rd-bento-card">
                <div className="rd-bento-head">
                  <Layers size={20} />
                  <h3>{"Карточки команды без Excel"}</h3>
                </div>
                <p>
                  {" Забудьте о таблицах Excel. Роль, ставка, станции и смены каждого сотрудника — в аккуратных интерактивных карточках. "}</p>

                <div className="rd-staff-cards">
                  <div className="rd-staff-mini">
                    <span className="rd-avatar">
                      <Users size={16} />
                    </span>
                    <div>
                      <strong>{"Александра Морозова"}</strong>
                      <small>{"Зал + Бар · 38 ч / нед."}</small>
                    </div>
                    <span className="rd-rate-pill">$18 / h</span>
                  </div>
                  <div className="rd-staff-mini">
                    <span className="rd-avatar rd-avatar-alt">
                      <ChefHat size={16} />
                    </span>
                    <div>
                      <strong>{"Пётр Соколов"}</strong>
                      <small>{"Кухня · 40 ч / нед."}</small>
                    </div>
                    <span className="rd-rate-pill">$22 / h</span>
                  </div>
                </div>
              </article>
            </div>

            <div className="rd-section-footer-cta">
              <Link href="/demo/staff" className="landing-text-link rd-cta-link">
                {" Открыть демо графика и зарплат "}<ArrowRight size={18} />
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
                <Bot size={16} /> {" 04 / СКЛАД И TELEGRAM AI-БОТ "}</span>
              <h2 id="inventory-title">
                {" Напишите в Telegram. AI-агент обновит склад и покажет каждую потерю. "}</h2>
              <p>
                {" Повар ошибся или продукт испортился? Просто отправьте сообщение боту в Telegram — например, «испортились 5 апельсинов» или «заказал 2 кг пекинской капусты». AI-агент найдёт позицию и запишет списание или заказ. "}</p>

              <div className="rd-telegram-mock">
                <div className="rd-tg-header">
                  <span className="rd-tg-avatar">
                    <Bot size={16} />
                  </span>
                  <strong>{"Telegram AI-бот склада"}</strong>
                  <span className="rd-tg-online">AI</span>
                </div>
                <div className="rd-tg-messages">
                  <div className="rd-tg-msg rd-tg-user">
                    {" 5 апельсинов испортились "}</div>
                  <div className="rd-tg-msg rd-tg-bot">
                    <Check size={14} /> {" Записано списание: −5 шт. Апельсины. Остаток обновлён и добавлен в отчёт потерь. "}</div>
                  <div className="rd-tg-msg rd-tg-user">
                    {" Заказал 2 кг пекинской капусты "}</div>
                  <div className="rd-tg-msg rd-tg-bot">
                    <Check size={14} /> {" Записан заказ: +2 кг Пекинская капуста. Добавлено в историю закупок. "}</div>
                </div>
              </div>

              <div className="rd-variance-card">
                <div className="rd-variance-head">
                  <ShieldAlert size={18} />
                  <h3>{"Сверка расхождений в конце месяца"}</h3>
                </div>
                <p>
                  {" В конце месяца сравнивайте продажи по POS и Live Table Order с фактическим расходом со склада. Точно выявляйте кражи, неучтённую порчу или перерасход порций — в наглядных карточках вместо таблиц. "}</p>
                <div className="rd-variance-bars">
                  <div>
                    <span>{"Продажи POS + Live (расчёт)"}</span>
                    <strong>18.6 kg</strong>
                  </div>
                  <div>
                    <span>{"Фактический расход склада"}</span>
                    <strong>20.0 kg</strong>
                  </div>
                </div>
                <div className="rd-variance-alert">
                  {" Выявлено расхождение: −1,4 кг (проверьте порции и списания) "}</div>
              </div>

              <Link
                href="/demo/inventory"
                className="landing-text-link rd-cta-link"
              >
                {" Открыть демо склада "}<ArrowRight size={18} />
              </Link>
            </article>

            {/* Kitchen Management */}
            <article id="kitchen" className="rd-ops-panel">
              <span className="landing-eyebrow">
                <ChefHat size={16} /> {" 05 / УПРАВЛЕНИЕ КУХНЕЙ И МАРЖОЙ "}</span>
              <h2>
                {" Никакого хаоса в таблицах техкарт. Каждое блюдо знает свою точную маржу. "}</h2>
              <p>
                {" Вести рецептуры, описания и заметки в Excel — это хаос, где любая правка занимает время и ведёт к ошибкам. В Restaurant Dom вы настраиваете меню один раз, связываете каждую порцию со складом, и маржа считается автоматически. Сортируйте меню по категориям, бестселлерам или самой высокой марже. "}</p>

              <div className="rd-kitchen-mock">
                <div className="rd-kitchen-sort">
                  <span>
                    <SlidersHorizontal size={13} /> {" Сортировка: "}</span>
                  <span className="rd-sort-pill rd-sort-active">
                    {" Макс. маржа "}</span>
                  <span className="rd-sort-pill">{"Бестселлеры"}</span>
                  <span className="rd-sort-pill">{"Категория"}</span>
                </div>

                <div className="rd-recipe-card">
                  <div className="rd-recipe-top">
                    <div>
                      <h4>{"Фисташковый рамен"}</h4>
                      <span className="landing-pill">
                        <Sparkles size={11} /> {" Связано со складом · Авто-маржа "}</span>
                    </div>
                    <ChefHat size={20} />
                  </div>

                  <div className="landing-recipe-numbers">
                    <div>
                      <small>{"Цена продажи"}</small>
                      <strong>{"$18.00"}</strong>
                    </div>
                    <div>
                      <small>{"Себестоимость порции"}</small>
                      <strong>{"$4.14"}</strong>
                    </div>
                    <div>
                      <small>{"Маржа"}</small>
                      <strong className="rd-margin-accent">{"77.0%"}</strong>
                    </div>
                  </div>

                  <div className="landing-cost-track">
                    <span style={{ width: "23%" }} />
                  </div>

                  <div className="rd-ingredients-list">
                    <div className="landing-mini-row">
                      <span>{"Лапша рамен · 160 г (со склада)"}</span>
                      <strong>$1.10</strong>
                    </div>
                    <div className="landing-mini-row">
                      <span>{"Фисташковая паста и бульон · 280 мл"}</span>
                      <strong>$2.14</strong>
                    </div>
                    <div className="landing-mini-row">
                      <span>{"Топпинги и зелень · 65 г"}</span>
                      <strong>$0.90</strong>
                    </div>
                  </div>

                  <div className="rd-kitchen-sync-note">
                    <Check size={15} />
                    <span>
                      {" Обновите цену на складе → маржа каждого связанного блюда пересчитается мгновенно "}</span>
                  </div>
                </div>
              </div>

              <Link
                href="/demo/kitchen"
                className="landing-text-link rd-cta-link"
              >
                {" Открыть демо кухни и рецептур "}<ArrowRight size={18} />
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
                {" КАК ВСЁ РАБОТАЕТ ВМЕСТЕ "}</span>
              <h2 id="steps-title">
                {" От первого касания за столиком "}<br />
                {" до чистой прибыли в конце месяца. "}</h2>
            </div>
            <div className="landing-steps">
              {[
                {
                  icon: Nfc,
                  n: "01",
                  title: "Разместите NFC-метки и подключите POS",
                  text: "Положите NFC-метку на каждый столик и загрузите данные POS. Меню, карта зала и дашборд готовы за считанные минуты.",
                },
                {
                  icon: Smartphone,
                  n: "02",
                  title: "Фиксируйте каждый заказ, контакт и грамм",
                  text: "Гости заказывают и оставляют контакты для SMS/WhatsApp, кухня отмечает списания в Telegram, а сотрудники отмечают смены по 4-значному PIN.",
                },
                {
                  icon: TrendingUp,
                  n: "03",
                  title: "Управляйте рестораном на основе цифр",
                  text: "Снизьте ФОТ с 34% до 28%, находите расхождения склада, защищайте маржу блюд и заполняйте тихие вечера в один клик.",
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
            <span className="landing-eyebrow">{"ПЕРЕД НАЧАЛОМ"}</span>
            <h2 id="faq-title">{"Несколько хороших вопросов."}</h2>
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
              {" ГОТОВЫ УПРАВЛЯТЬ РЕСТОРАНОМ ПО ЦИФРАМ? "}</span>
            <h2 id="cta-title">
              {" Единая система от столика "}<br />
              {" до склада и кухни. "}</h2>
            <p>
              {" Откройте интерактивное Live-демо и полную панель управления без регистрации. Когда будете готовы — подключите Restaurant Dom в вашем заведении. "}</p>
            <Actions light />
            <small>{"Демо бесплатно и не требует входа."}</small>
          </div>
        </section>
      </main>

      <FooterToolsDirectory />

      <footer className="landing-footer landing-wrap">
        <div>
          <strong>Restaurant Dom</strong>
          <p>{"Комплексная операционная система для современных ресторанов, кафе и баров."}</p>
        </div>
        <nav aria-label="Подвал сайта">
          <Link href="/tools">{"Инструменты"}</Link>
          <Link href="/demo-live">{"Live Демо"}</Link>
          <Link href="/demo">{"Демо"}</Link>
          <Link href="/pricing">{"Тарифы"}</Link>
          <Link href="/pricing#contact-support">{"Связаться с поддержкой"}</Link>
          <Link href="/privacy-policy">{"Конфиденциальность"}</Link>
          <Link href="/terms">{"Условия"}</Link>
        </nav>
      </footer>
    </div>
  );
}
