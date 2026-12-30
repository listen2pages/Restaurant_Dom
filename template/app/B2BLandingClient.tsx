import Link from "next/link";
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
    label: "Zamówienia NFC",
    detail: "Zamówienia ze stolika bez aplikacji",
  },
  {
    id: "marketing",
    icon: MessageSquareText,
    label: "SMS i WhatsApp",
    detail: "Automatyczne kampanie do gości",
  },
  {
    id: "crm",
    icon: BarChart3,
    label: "Analityka CRM i POS",
    detail: "Pełna analityka sprzedaży i gości",
  },
  {
    id: "staff",
    icon: Users,
    label: "Grafik i personel",
    detail: "Zmiany z danych i PIN clock-in",
  },
  {
    id: "inventory",
    icon: Package,
    label: "Magazyn AI i kuchnia",
    detail: "Bot Telegram AI i marże receptur",
  },
];

const marketingStats = [
  {
    value: "15%",
    title: "Tylko 15% restauracji",
    text: "Prawie każdy promuje się w social mediach, ale tylko 15% korzysta z marketingu SMS/WhatsApp — zero tłumów, maksimum widoczności.",
  },
  {
    value: "85%",
    title: "Woli wiadomość tekstową",
    text: "85% gości woli otrzymać krótki SMS niż telefon czy e-mail — osobisty kontakt z imieniem i ofertą dokładnie na czas.",
  },
  {
    value: "64%",
    title: "Poleca takie marki",
    text: "64% konsumentów uważa, że firmy piszące SMS szanują ich czas i chętnie poleciłoby je znajomym.",
  },
  {
    value: "+125%",
    title: "Wzrost zysku (Harvard)",
    text: "Badania Harvardu pokazują, że zwiększenie powrotów gości o zaledwie 5% może podnieść zyski nawet o 125%.",
  },
  {
    value: "25×",
    title: "$25 za każdego $1",
    text: "Wysłanie wiadomości kosztuje grosze, a średni zwrot w gastronomii sięga 25× — szybciej i skuteczniej niż posty w social mediach.",
  },
];

const crmMetrics = [
  { label: "Śr. czas przy stoliku", value: "54 min" },
  { label: "Śr. czas przygotowania", value: "11 min" },
  { label: "Śr. czas realizacji (ticket)", value: "14 min" },
  { label: "Godziny i dni szczytu", value: "Sob · 19:00–21:30" },
  { label: "Wskaźnik dobierania", value: "68%" },
  { label: "Średni napiwek", value: "13,8%" },
];

const crmChecklist = [
  "Przychód brutto i pobrany podatek",
  "Bestsellery wg przychodu i ilości",
  "Analiza koszyka i zachowań gości",
  "Wyniki personelu i napiwki",
];

export const landingFaqs = [
  {
    q: "Czy goście muszą pobierać aplikację, aby zamawiać przez NFC?",
    a: "Nie. Goście przykładają telefon do tagu NFC na stoliku i natychmiast widzą menu w przeglądarce — bez aplikacji i bez zakładania konta. Kilka osób przy tym samym stoliku może dodawać pozycje do wspólnego rachunku i zapłacić kartą, Apple Pay lub Google Pay.",
  },
  {
    q: "Jak Restaurant Dom buduje moją listę SMS i WhatsApp?",
    a: "Na ekranie zamówienia przy stoliku pokazujesz zachętę — np. darmowy deser przy następnej wizycie lub 10% rabatu dziś. Goście wpisują numer telefonu i datę urodzin, a Ty w jednym miejscu wysyłasz kampanie w puste dni oraz automatyczne oferty urodzinowe.",
  },
  {
    q: "Czy mogę analizować dane ze swojego obecnego systemu POS?",
    a: "Tak. Restaurant Dom przechowuje wszystkie dane z Live Table Order oraz analizuje eksporty z Twojego systemu POS — pokazując godziny szczytu, bestsellery, analizę koszyka, wskaźnik dobierania, napiwki i wyniki zespołu, których sam POS nie dostarcza.",
  },
  {
    q: "Jak działa grafik oparty na danych i 4-cyfrowy kalkulator godzin?",
    a: "Na podstawie historycznego popytu system tworzy szablon zmian dopasowany do prawdziwych godzin szczytu, pomagając zejść z kosztu pracy z 34% do ok. 28%. Pracownicy rozpoczynają i kończą zmianę swoim 4-cyfrowym kodem PIN, a dokładne godziny trafiają prosto do panelu.",
  },
  {
    q: "Jak bot AI w Telegramie pomaga w kontroli magazynu i marży?",
    a: "Zespół wysyła krótką wiadomość w Telegramie o stracie lub zamówieniu, a agent AI aktualizuje stan magazynowy. Na koniec miesiąca porównujesz sprzedaż z fizycznym zużyciem, a każda receptura w kuchni automatycznie przelicza koszt porcji i marżę na podstawie cen z magazynu.",
  },
  {
    q: "Czy mogę przetestować Restaurant Dom przed wyborem planu?",
    a: "Tak. Zarówno Live Table Order, jak i cały panel restauracji (analityka POS, personel, magazyn i kuchnia) możesz przetestować w bezpłatnym, interaktywnym demo bez logowania.",
  },
];

function Actions({ light = false }: { light?: boolean }) {
  return (
    <div className="landing-actions">
      <Link
        href="/pricing"
        className={"landing-button " + (light ? "landing-button-light" : "")}
      >
        Wybierz subskrypcję <ArrowRight size={18} />
      </Link>
      <Link
        href="/demo"
        className={
          "landing-button landing-secondary " +
          (light ? "landing-secondary-light" : "")
        }
      >
        Otwórz bezpłatne demo <ArrowRight size={18} />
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
              <span className="landing-dot" /> SYSTEM OPERACYJNY DLA NOWOCZESNEJ
              GASTRONOMII
            </span>
            <h1 id="landing-h1" className="rd-hero-title">
              <span>Kompleksowe</span> oprogramowanie do zarządzania restauracją
            </h1>
            <nav
              className="rd-hero-pillars-wrap"
              aria-label="Pięć filarów w jednej platformie"
            >
              <span className="rd-hero-pillars-label">
                Pięć filarów w jednej platformie
              </span>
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
                <Check size={15} /> Bez aplikacji dla gości
              </span>
              <span>
                <Check size={15} /> Działa z Twoim POS
              </span>
              <span>
                <Check size={15} /> Interaktywne demo bez logowania
              </span>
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
                aria-label="Nagranie panelu sprzedaży: dodanie pliku POS, analiza i wykresy przychodu"
              />
            </div>

            <div className="rd-hero-float-row">
              <div className="rd-float-card rd-float-green">
                <span className="rd-float-icon">
                  <TrendingUp size={18} />
                </span>
                <div>
                  <small>Koszt pracy</small>
                  <strong>34% → 28%</strong>
                  <span>Oszczędność $6 na każdych $100</span>
                </div>
              </div>
              <div className="rd-float-card rd-float-amber">
                <span className="rd-float-icon">
                  <MessageSquareText size={18} />
                </span>
                <div>
                  <small>Zwrot z SMS / WhatsApp</small>
                  <strong>25× ROI</strong>
                  <span>$25 przychodu z każdego $1</span>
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
                <Nfc size={16} /> 01A / LIVE TABLE ORDER · TAG NFC
              </span>
              <h2 id="live-order-title">
                Twój kelner nie może być przy każdym stoliku naraz. Ten mały tag
                NFC — może.
              </h2>
              <p className="rd-feature-lead">
                Dwóch gości siada przy stoliku 5 i przykłada telefon do
                dyskretnego chipu NFC. Bez pobierania aplikacji, bez zakładania
                konta. Zamawiają prosto ze stolika, a jedno kliknięcie obsługi
                uruchamia kuchnię.
              </p>

              <div className="rd-timeline">
                <div className="rd-timeline-item">
                  <span className="rd-timeline-icon">
                    <Smartphone size={18} />
                  </span>
                  <div>
                    <h3>Przyłóż telefon i zamów</h3>
                    <p>
                      Zero aplikacji i logowania. Goście otwierają menu jednym
                      dotknięciem chipu NFC, a obsługa akceptuje zamówienie
                      jednym kliknięciem.
                    </p>
                  </div>
                </div>
                <div className="rd-timeline-item">
                  <span className="rd-timeline-icon">
                    <Users size={18} />
                  </span>
                  <div>
                    <h3>Ten sam stolik, jeden rachunek</h3>
                    <p>
                      Jeszcze jeden drink? Drugi gość dodaje go ze swojego
                      telefonu — wszystko trafia automatycznie na ten sam
                      rachunek stolika.
                    </p>
                  </div>
                </div>
                <div className="rd-timeline-item">
                  <span className="rd-timeline-icon">
                    <Gamepad2 size={18} />
                  </span>
                  <div>
                    <h3>Wi-Fi, gry i wezwanie kelnera</h3>
                    <p>
                      Czekając na dania, goście dostają hasło do Wi-Fi i mogą
                      grać solo, ze swoim stolikiem lub przeciwko całej sali.
                      Potrzebują czegoś? Wzywają kelnera z telefonu.
                    </p>
                  </div>
                </div>
                <div className="rd-timeline-item">
                  <span className="rd-timeline-icon">
                    <CreditCard size={18} />
                  </span>
                  <div>
                    <h3>Płatność przy stoliku</h3>
                    <p>
                      Gdy skończą, proszą o rachunek i płacą kartą, Apple Pay
                      lub Google Pay. Jeden tag na każdym stoliku — a zespół
                      widzi całą salę na jednym ekranie.
                    </p>
                  </div>
                </div>
              </div>

              <Link href="/demo-live" className="landing-text-link rd-cta-link">
                Otwórz interaktywne demo Live Order <ArrowRight size={18} />
              </Link>
            </div>

            <div className="rd-nfc-showcase">
              <div className="rd-phone-mockup">
                <div className="rd-phone-notch" />
                <div className="rd-phone-head">
                  <span className="rd-badge-live">
                    <Nfc size={13} /> Stolik 5
                  </span>
                  <small>Połączono przez NFC · Bez aplikacji</small>
                </div>

                <div className="rd-phone-card">
                  <div className="rd-phone-card-top">
                    <strong>Wspólne zamówienie stolika</strong>
                    <span className="rd-status-cooking">Kuchnia gotuje</span>
                  </div>
                  <div className="rd-order-line">
                    <span>Telefon 1 · Ramen pistacjowy</span>
                    <strong>$18</strong>
                  </div>
                  <div className="rd-order-line">
                    <span>Telefon 1 · Gyoza z wieprzowiną</span>
                    <strong>$11</strong>
                  </div>
                  <div className="rd-order-line rd-order-line-new">
                    <div>
                      <span>Telefon 2 · +1 Martini Fiero Spritz</span>
                      <small>Dodano z 2. telefonu</small>
                    </div>
                    <strong>$12</strong>
                  </div>
                </div>

                <div className="rd-phone-perks">
                  <div className="rd-perk-chip">
                    <Wifi size={14} /> Wi-Fi: DomGuest24
                  </div>
                  <div className="rd-perk-chip rd-perk-gold">
                    <Gamepad2 size={14} /> Gry stolikowe · #2 w lokalu
                  </div>
                  <div className="rd-perk-chip rd-perk-alert">
                    <BellRing size={14} /> Wezwij kelnera
                  </div>
                </div>

                <div className="rd-phone-pay">
                  <span>Zapłać przy stoliku</span>
                  <div className="rd-pay-badges">
                    <span>Karta</span>
                    <span>Apple Pay</span>
                    <span>Google Pay</span>
                  </div>
                </div>
              </div>

              <div className="rd-floor-card">
                <div className="rd-floor-head">
                  <strong>Podgląd sali na żywo</strong>
                  <span>Cała sala w jednym widoku</span>
                </div>
                <div className="rd-floor-grid">
                  <div className="rd-table-tile rd-tile-active">
                    <span className="rd-tile-dot" />
                    <strong>Stolik 1 · Zamówiono</strong>
                  </div>
                  <div className="rd-table-tile rd-tile-bill">
                    <span className="rd-tile-dot" />
                    <strong>Stolik 3 · Prośba o rachunek</strong>
                  </div>
                  <div className="rd-table-tile rd-tile-call">
                    <span className="rd-tile-dot" />
                    <strong>Stolik 5 · Wzywa kelnera</strong>
                  </div>
                  <div className="rd-table-tile rd-tile-open">
                    <span className="rd-tile-dot" />
                    <strong>Stolik 7 · Wolny</strong>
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
                  <MessageSquareText size={16} /> 01B / MARKETING SMS I WHATSAPP
                </span>
                <h2 id="marketing-title">
                  Zamień każde dotknięcie stolika w bazę gości, która zapełnia
                  puste wieczory.
                </h2>
                <p>
                  Na tym samym ekranie zamówienia wyświetl ofertę — np. „Darmowy
                  deser przy kolejnej wizycie” albo „10% rabatu na dzisiejszy
                  rachunek” — aby goście chętnie zostawili swój numer i datę
                  urodzin. Zbierasz setki kontaktów, a gdy sala jest pusta,
                  jednym kliknięciem wysyłasz kampanię lub automatyczne życzenia
                  urodzinowe z zaproszeniem na kolację.
                </p>
              </div>

              <div className="rd-marketing-flow">
                <div className="rd-optin-card">
                  <div className="rd-optin-head">
                    <Gift size={18} />
                    <span>Ekran gościa · Stolik 5</span>
                  </div>
                  <h3>Darmowy deser przy następnej wizycie</h3>
                  <p>
                    Lub 10% zniżki na dzisiejszy rachunek — podaj numer i datę
                    urodzin.
                  </p>
                  <div className="rd-fake-inputs">
                    <div>
                      <small>Numer telefonu</small>
                      <span>+1 (555) 234-8910</span>
                    </div>
                    <div>
                      <small>Data urodzin</small>
                      <span>14 Oct</span>
                    </div>
                  </div>
                  <span className="rd-optin-btn">Odbierz ofertę</span>
                </div>

                <div className="rd-campaign-card">
                  <div className="rd-campaign-head">
                    <span>
                      <Send size={15} /> Kampania 1 kliknięciem
                    </span>
                    <span className="rd-campaign-pill">482 zebrane numery</span>
                  </div>
                  <div className="rd-sms-bubble">
                    <strong>Cichy wtorek? Wyślij wiadomość do wszystkich</strong>
                    <p>
                      „Hej Alex! Dzisiaj wieczorem 2 za 1 na koktajle przy
                      stoliku. Zarezerwuj lub wpadnij przed 20:00!”
                    </p>
                  </div>
                  <div className="rd-sms-bubble rd-sms-birthday">
                    <strong>
                      <Cake size={14} /> Automatyczne urodziny
                    </strong>
                    <p>
                      „Wszystkiego najlepszego! Zorganizuj u nas kolację
                      urodzinową — deser dla całego stolika na nasz koszt.”
                    </p>
                  </div>
                  <div className="rd-campaign-foot">
                    <Check size={14} /> Śledź wskaźnik otwarć i kliknięć na żywo
                  </div>
                </div>
              </div>
            </div>

            <div className="rd-stats-header">
              <h3>
                Dlaczego SMS i WhatsApp wygrywają z mediami społecznościowymi
              </h3>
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
                <BarChart3 size={16} /> 02 / CRM RESTAURACYJNY I DASHBOARD POS
              </span>
              <h2 id="crm-title">
                Wszystkie dane z sali i POS. Analizy, których Twój system POS
                sam nie policzy.
              </h2>
              <p className="rd-feature-lead">
                Każde zamówienie z Live Table Order zapisuje się automatycznie,
                a eksporty z Twojego systemu POS zamieniają się w kompletny
                obraz restauracji — od zachowań gości po szkolenie zespołu,
                inżynierię menu i cennik.
              </p>

              <ul className="rd-checklist">
                {crmChecklist.map((item) => (
                  <li key={item}>
                    <Check size={16} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <Link href="/demo/panel" className="landing-text-link rd-cta-link">
                Sprawdź demo CRM i POS <ArrowRight size={18} />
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
                <Users size={16} /> 03 / ZARZĄDZANIE PERSONELEM
              </span>
              <h2 id="staff-title">Gastronomia to nauka, nie zgadywanka.</h2>
              <p>
                Z każdych $100 wydanych przez gościa aż $34 trafia na
                wynagrodzenia godzinowe. Zamiast kopiować ten sam grafik co
                tydzień, Restaurant Dom dopasowuje każdą godzinę zmiany do
                realnego popytu z danych POS — redukując koszt pracy z 34% do
                28% i oszczędzając $6 na każdych $100.
              </p>
            </div>

            <div className="rd-staff-bento">
              {/* Data-Driven Scheduling */}
              <article className="rd-bento-card rd-bento-wide">
                <div className="rd-bento-head">
                  <CalendarDays size={20} />
                  <h3>Grafik oparty na danych</h3>
                </div>
                <p>
                  Koniec ze zmianami 12:00–00:00 dla wszystkich 8 kelnerów i 3
                  kucharzy w sobotę. System tworzy szablon dopasowany do godzin
                  szczytu i cross-trainingu na stanowiskach — przypisujesz
                  pracowników ręcznie lub automatycznie.
                </p>

                <div className="rd-schedule-compare">
                  <div className="rd-sched-row rd-sched-old">
                    <div className="rd-sched-meta">
                      <strong>Stary sposób (zgadywanie)</strong>
                      <span className="rd-tag-bad">34% koszt pracy</span>
                    </div>
                    <small>Sobota: 8 kelnerów + 3 kucharzy · 12:00–00:00</small>
                    <div className="rd-bar-track">
                      <span className="rd-bar-fill-bad" />
                    </div>
                  </div>

                  <div className="rd-sched-row rd-sched-new">
                    <div className="rd-sched-meta">
                      <strong>Restaurant Dom (wg popytu)</strong>
                      <span className="rd-tag-good">
                        28% · Oszczędzasz $6 / $100
                      </span>
                    </div>
                    <small>
                      Fale zmian: 12:00–16:00, 17:00–23:00 · Cross-trained
                    </small>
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
                  <h3>Kalkulator godzin · Kod PIN (4 cyfry)</h3>
                </div>
                <p>
                  Pracownik przychodzi do pracy i wpisuje swój 4-cyfrowy kod —
                  licznik startuje. Po zmianie wpisuje kod ponownie, a godziny
                  liczą się automatycznie w panelu. Zero przepłaconych godzin i
                  spóźnień.
                </p>

                <div className="rd-pin-widget">
                  <small>Wpisz 4-cyfrowy kod pracownika</small>
                  <div className="rd-pin-dots" aria-hidden="true">
                    <span>4</span>
                    <span>8</span>
                    <span>2</span>
                    <span>9</span>
                  </div>
                  <div className="rd-pin-status">
                    <Clock size={14} /> Zmiana aktywna · 07h 42m
                  </div>
                  <span className="rd-pin-sync">
                    <Check size={13} /> Zapisano automatycznie na koncie
                  </span>
                </div>
              </article>

              {/* Visual Staff Cards */}
              <article className="rd-bento-card">
                <div className="rd-bento-head">
                  <Layers size={20} />
                  <h3>Czytelne karty zespołu (bez Excela)</h3>
                </div>
                <p>
                  Zamiast arkuszy kalkulacyjnych — przejrzyste karty ze
                  stanowiskiem, stawką, przepracowanymi godzinami i łatwą
                  edycją zmian.
                </p>

                <div className="rd-staff-cards">
                  <div className="rd-staff-mini">
                    <span className="rd-avatar">
                      <Users size={16} />
                    </span>
                    <div>
                      <strong>Aleksandra Mazur</strong>
                      <small>Sala + Bar · 38 h / tydz.</small>
                    </div>
                    <span className="rd-rate-pill">$18 / h</span>
                  </div>
                  <div className="rd-staff-mini">
                    <span className="rd-avatar rd-avatar-alt">
                      <ChefHat size={16} />
                    </span>
                    <div>
                      <strong>Piotr Lis</strong>
                      <small>Kuchnia · 40 h / tydz.</small>
                    </div>
                    <span className="rd-rate-pill">$22 / h</span>
                  </div>
                </div>
              </article>
            </div>

            <div className="rd-section-footer-cta">
              <Link href="/demo/staff" className="landing-text-link rd-cta-link">
                Zobacz demo grafiku i płac <ArrowRight size={18} />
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
                <Bot size={16} /> 04 / ZARZĄDZANIE MAGAZYNEM I BOT AI
              </span>
              <h2 id="inventory-title">
                Napisz na Telegramie. Agent AI zaktualizuje magazyn i wskaże
                każdą stratę.
              </h2>
              <p>
                Kucharz się pomylił lub coś się zepsuło? Wystarczy krótka
                wiadomość w bocie Telegram — np. „5 pomarańczy zepsutych” albo
                „zamówiłem 2 kg kapusty pekińskiej”. Agent AI sprawdzi produkt i
                zapisze stratę lub dostawę.
              </p>

              <div className="rd-telegram-mock">
                <div className="rd-tg-header">
                  <span className="rd-tg-avatar">
                    <Bot size={16} />
                  </span>
                  <strong>Bot AI · Telegram Magazyn</strong>
                  <span className="rd-tg-online">AI</span>
                </div>
                <div className="rd-tg-messages">
                  <div className="rd-tg-msg rd-tg-user">
                    5 pomarańczy zepsutych
                  </div>
                  <div className="rd-tg-msg rd-tg-bot">
                    <Check size={14} /> Zapisano stratę: −5 szt. Pomarańcze.
                    Stan zaktualizowany i dodany do raportu strat.
                  </div>
                  <div className="rd-tg-msg rd-tg-user">
                    Zamówiłem 2 kg kapusty pekińskiej
                  </div>
                  <div className="rd-tg-msg rd-tg-bot">
                    <Check size={14} /> Zapisano dostawę: +2 kg Kapusta
                    pekińska. Dodano do historii zakupów.
                  </div>
                </div>
              </div>

              <div className="rd-variance-card">
                <div className="rd-variance-head">
                  <ShieldAlert size={18} />
                  <h3>Kontrola rozbieżności na koniec miesiąca</h3>
                </div>
                <p>
                  Porównaj to, co według POS i Live Table Order zostało
                  sprzedane, z tym, co fizycznie wyszło z magazynu. Wykryjesz
                  dokładnie kradzieże, niezgłoszone straty lub zbyt duże porcje
                  — w przejrzystych kartach zamiast Excela.
                </p>
                <div className="rd-variance-bars">
                  <div>
                    <span>Sprzedaż POS + Live (teoretycznie)</span>
                    <strong>18.6 kg</strong>
                  </div>
                  <div>
                    <span>Fizyczny rozchód z magazynu</span>
                    <strong>20.0 kg</strong>
                  </div>
                </div>
                <div className="rd-variance-alert">
                  Wykryta rozbieżność: −1,4 kg (sprawdź porcjowanie / straty)
                </div>
              </div>

              <Link
                href="/demo/inventory"
                className="landing-text-link rd-cta-link"
              >
                Sprawdź demo magazynu <ArrowRight size={18} />
              </Link>
            </article>

            {/* Kitchen Management */}
            <article id="kitchen" className="rd-ops-panel">
              <span className="landing-eyebrow">
                <ChefHat size={16} /> 05 / ZARZĄDZANIE KUCHNIĄ I MARŻĄ
              </span>
              <h2>
                Koniec z chaosem w arkuszach receptur. Każde danie zna swoją
                marżę.
              </h2>
              <p>
                Prowadzenie receptur, opisów i notatek w Excelu zamienia kuchnię
                w chaos, a każda zmiana ceny składnika rodzi błędy. W Restaurant
                Dom ustawiasz menu raz, łączysz każdą porcję z pozycjami z
                magazynu, a marża liczy się automatycznie. Sortuj menu według
                kategorii, bestsellerów lub najwyższej marży.
              </p>

              <div className="rd-kitchen-mock">
                <div className="rd-kitchen-sort">
                  <span>
                    <SlidersHorizontal size={13} /> Sortuj wg:
                  </span>
                  <span className="rd-sort-pill rd-sort-active">
                    Najwyższa marża
                  </span>
                  <span className="rd-sort-pill">Bestsellery</span>
                  <span className="rd-sort-pill">Kategoria</span>
                </div>

                <div className="rd-recipe-card">
                  <div className="rd-recipe-top">
                    <div>
                      <h4>Ramen pistacjowy</h4>
                      <span className="landing-pill">
                        <Sparkles size={11} /> Połączone z magazynem · Auto-marża
                      </span>
                    </div>
                    <ChefHat size={20} />
                  </div>

                  <div className="landing-recipe-numbers">
                    <div>
                      <small>Cena sprzedaży</small>
                      <strong>$18.00</strong>
                    </div>
                    <div>
                      <small>Koszt porcji</small>
                      <strong>$4.14</strong>
                    </div>
                    <div>
                      <small>Marża</small>
                      <strong className="rd-margin-accent">77.0%</strong>
                    </div>
                  </div>

                  <div className="landing-cost-track">
                    <span style={{ width: "23%" }} />
                  </div>

                  <div className="rd-ingredients-list">
                    <div className="landing-mini-row">
                      <span>Makaron ramen · 160 g (z magazynu)</span>
                      <strong>$1.10</strong>
                    </div>
                    <div className="landing-mini-row">
                      <span>Pasta pistacjowa i bulion · 280 ml</span>
                      <strong>$2.14</strong>
                    </div>
                    <div className="landing-mini-row">
                      <span>Dodatki i zioła · 65 g</span>
                      <strong>$0.90</strong>
                    </div>
                  </div>

                  <div className="rd-kitchen-sync-note">
                    <Check size={15} />
                    <span>
                      Zmieniasz cenę w magazynie → marża każdej receptury
                      aktualizuje się natychmiast
                    </span>
                  </div>
                </div>
              </div>

              <Link
                href="/demo/kitchen"
                className="landing-text-link rd-cta-link"
              >
                Sprawdź demo kuchni i receptur <ArrowRight size={18} />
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
                JAK TO WSZYSTKO DZIAŁA RAZEM
              </span>
              <h2 id="steps-title">
                Od pierwszego tapnięcia przy stoliku
                <br />
                do zysku na koniec miesiąca.
              </h2>
            </div>
            <div className="landing-steps">
              {[
                {
                  icon: Nfc,
                  n: "01",
                  title: "Połóż tagi NFC i połącz POS",
                  text: "Umieść tag NFC na każdym stoliku lub wgraj eksporty z systemu POS. Menu, sala i panel startują w kilka minut.",
                },
                {
                  icon: Smartphone,
                  n: "02",
                  title: "Zbieraj zamówienia, kontakty i ruchy",
                  text: "Goście zamawiają i dołączają do listy SMS/WhatsApp, kucharze zgłaszają straty na Telegramie, a zespół odbija zmiany 4-cyfrowym PIN-em.",
                },
                {
                  icon: TrendingUp,
                  n: "03",
                  title: "Podejmuj decyzje oparte na liczbach",
                  text: "Obniż koszt pracy z 34% do 28%, wykryj rozbieżności w magazynie, chroń marżę dań i zapełniaj ciche wieczory jednym kliknięciem.",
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
            <span className="landing-eyebrow">ZANIM ZACZNIESZ</span>
            <h2 id="faq-title">Kilka dobrych pytań.</h2>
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
              GOTOWY NA RESTAURACJĘ BEZ ZGADYWANIA?
            </span>
            <h2 id="cta-title">
              Jeden system od stolika
              <br />
              aż po zaplecze i kuchnię.
            </h2>
            <p>
              Sprawdź interaktywne demo Live Order oraz pełny panel zarządzania.
              Gdy będziesz gotowy, uruchom Restaurant Dom w swoim lokalu.
            </p>
            <Actions light />
            <small>Demo jest bezpłatne i nie wymaga logowania.</small>
          </div>
        </section>
      </main>

      <FooterToolsDirectory />

      <footer className="landing-footer landing-wrap">
        <div>
          <strong>Restaurant Dom</strong>
          <p>Kompleksowy system operacyjny dla restauracji, kawiarni i barów.</p>
        </div>
        <nav aria-label="Stopka">
          <Link href="/tools">Narzędzia</Link>
          <Link href="/demo-live">Live Demo</Link>
          <Link href="/demo">Demo</Link>
          <Link href="/pricing">Cennik</Link>
          <Link href="/pricing#contact-support">Kontakt ze wsparciem</Link>
          <Link href="/privacy-policy">Prywatność</Link>
          <Link href="/terms">Regulamin</Link>
        </nav>
      </footer>
    </div>
  );
}
