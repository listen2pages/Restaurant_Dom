'use client';
import { formatMoney, getCurrency } from '@/utils/global-settings';
import { useRegionalSettings } from '@/i18n/useRegionalSettings';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { ExternalLink, Plus, Tablet } from 'lucide-react';
import { useWorkspacePeriod } from '@/i18n/WorkspacePeriod';
import { datesBetween, monthEnd } from '@/utils/workspace/dates';
import { validPeriod } from "@/localized/pl/utils/panel/types";
import { payroll, rateOn, shiftHours, type Member, type PayRate, type Shift } from '@/utils/staff/math';
import StaffControls, { ScheduleNavigator } from "@/localized/pl/components/workspace/StaffControls";
import { DemoFooter, SubscribeDialog } from "@/localized/pl/components/demo/DemoExperience";

const money = (n: number | null) => (n === null ? 'Brak stawki' : formatMoney(n, getCurrency(), 'pl-PL'));
const num = (n: number) => n.toLocaleString('pl-PL', { maximumFractionDigits: 2 });
const dayLabel = (d: string) =>
  new Intl.DateTimeFormat('pl-PL', { day: '2-digit', month: '2-digit', weekday: 'short', timeZone: 'UTC' }).format(
    new Date(d + 'T12:00:00Z'),
  );

function Avatar({ member }: { member: Member }) {
  useRegionalSettings();
  return member.image_url ? (
    <Image unoptimized src={member.image_url} alt={member.name} width={56} height={56} className="rounded-full object-cover" />
  ) : (
    <span className="w-14 h-14 rounded-full bg-[#e7eadf] grid place-items-center text-xl" aria-hidden="true">
      {member.name.slice(0, 1) || '👤'}
    </span>
  );
}

export default function DemoStaffClient({
  members,
  shifts,
  initialRates,
}: {
  members: Member[];
  shifts: Shift[];
  initialRates: PayRate[];
}) {
  useRegionalSettings();
  const { period, setPeriod } = useWorkspacePeriod();
  const [tab, setTab] = useState('team');
  const [query, setQuery] = useState('');
  const [customRange, setCustomRange] = useState<{ period: string; start: string; end: string } | null>(null);
  const [pageState, setPageState] = useState<{ key: string; value: number }>({ key: '', value: 0 });
  const [rateOverrides, setRateOverrides] = useState<Record<string, string>>({});
  const [feature, setFeature] = useState<string | null>(null);

  const start = customRange?.period === period ? customRange.start : period + '-01';
  const end = customRange?.period === period ? customRange.end : monthEnd(period);
  const pageKey = `${period}:${start}:${end}`;
  const page = pageState.key === pageKey ? pageState.value : 0;
  const setPage = (value: number) => setPageState({ key: pageKey, value });

  function selectMonth(next: string) {
    setCustomRange(null);
    setPeriod(next);
  }

  const effectiveRates = useMemo<PayRate[]>(() => {
    if (!Object.keys(rateOverrides).length) return initialRates;
    return initialRates.map(r => {
      const raw = rateOverrides[r.member_id];
      if (raw === undefined) return r;
      const parsed = Number(raw);
      return Number.isFinite(parsed) && parsed >= 0 ? { ...r, rate: parsed } : r;
    });
  }, [initialRates, rateOverrides]);

  let dates: string[] = [];
  try {
    dates = datesBetween(start, end);
    if (!validPeriod(start.slice(0, 7)) || !validPeriod(end.slice(0, 7))) dates = [];
  } catch {
    /* Show the range error instead of calculating partial payroll. */
  }

  const rangeValid = dates.length > 0;
  const visibleDates = dates.slice(page * 7, page * 7 + 7);
  const filtered = members.filter(m =>
    (m.name + ' ' + m.position + ' ' + m.category).toLocaleLowerCase('pl-PL').includes(query.toLocaleLowerCase('pl-PL')),
  );
  const demoPinsById = useMemo(
    () => new Map(members.map((m, idx) => [m.id, String(1420 + idx * 137).slice(0, 4)])),
    [members],
  );

  const stats = (m: Member) => (rangeValid ? payroll(m, shifts, effectiveRates, start, end) : { hours: 0, days: 0, pay: null });
  const totalHours = members.reduce((s, m) => s + stats(m).hours, 0);
  const totalPay = members.every(m => stats(m).pay !== null)
    ? members.reduce((s, m) => s + (stats(m).pay || 0), 0)
    : null;

  return (
    <main className="demo-shell demo-staff demo-has-floating">
      <div className="demo-container pb-24">
        <h1 className="sr-only">{"Oprogramowanie do zarządzania personelem restauracji"}</h1>
        <div id="staff-tabs">
          <StaffControls
            tab={tab}
            onTab={setTab}
            count={members.length}
            query={query}
            onQuery={setQuery}
            start={start}
            end={end}
            onRange={(from, to) => {
              setCustomRange({ period, start: from, end: to });
            }}
            onMonth={selectMonth}
          />
        </div>

        {!rangeValid && (
          <p className="demo-error">{"Wybierz prawidłowy zakres do trzech miesięcy z lat 2025–2027."}</p>
        )}

        {tab === 'team' ? (
          <section className="demo-staff-content" role="tabpanel" id="team-panel" aria-labelledby="team-tab">
            <div className="demo-kpis">
              <div className="demo-kpi demo-kpi-feature">
                <span>{"Liczba pracowników"}</span>
                <strong>{members.length}</strong>
                <button
                  type="button"
                  className="demo-button"
                  onClick={() => setFeature('Dodawanie pracowników')}
                >
                  <Plus size={16} /> {" Dodaj nowego pracownika "}</button>
              </div>
              <div className="demo-kpi">
                <span>{"Zaplanowane godziny · cały zespół"}</span>
                <strong>{rangeValid ? num(totalHours) + ' h' : '—'}</strong>
                <small>
                  {start} — {end}
                </small>
              </div>
              <div className="demo-kpi">
                <span>{"Wynagrodzenia brutto · cały zespół"}</span>
                <strong>{rangeValid ? money(totalPay) : '—'}</strong>
                <small>{"Stawki obowiązujące w wybranym okresie"}</small>
              </div>
              <div className="demo-kpi">
                <span>{"Działy / osoby"}</span>
                <strong>
                  {new Set(members.map(m => m.category)).size} / {members.length}
                </strong>
              </div>
            </div>

            <div className="demo-grid-cards">
              {filtered.map(member => {
                const s = stats(member);
                const rate = rateOn(effectiveRates, member.id, end);
                return (
                  <article key={member.id} className="demo-card">
                    <div className="demo-person-top">
                      <Avatar member={member} />
                      <div>
                        <h2>{member.name}</h2>
                        <p className="demo-muted">
                          {member.position} · {member.category}
                        </p>
                      </div>
                    </div>
                    <div className="demo-person-stats">
                      <div>
                        <small>{"Stawka brutto / "}{rate?.pay_type === 'monthly' ? 'miesiąc' : 'godz.'}</small>
                        <strong>{money(rate?.rate ?? null)}</strong>
                      </div>
                      <div>
                        <small>{"Zaplanowane godziny"}</small>
                        <strong>{num(s.hours)} {" h"}</strong>
                      </div>
                    </div>
                    <div className="demo-person-salary">
                      <span>
                        {" Wynagrodzenie brutto "}<br />
                        {start} — {end}
                      </span>
                      <strong>{money(s.pay)}</strong>
                    </div>
                    <p className="demo-muted text-xs mt-3">{"Zatrudnienie: "}{member.employed_on}</p>
                    {member.notes && <p className="demo-muted text-sm mt-2">{member.notes}</p>}
                    <div className="demo-actions">
                      <button
                        type="button"
                        className="demo-button demo-button-secondary"
                        onClick={() => setFeature('Edycja danych pracownika')}
                      >
                        {" Edytuj "}</button>
                      <button
                        type="button"
                        className="demo-button demo-button-secondary"
                        onClick={() => setFeature('Usuwanie pracowników')}
                      >
                        {" Usuń "}</button>
                    </div>
                  </article>
                );
              })}
              {!filtered.length && (
                <p className="demo-empty">{"Brak pracowników. Dodaj pierwszą osobę lub zmień wyszukiwanie."}</p>
              )}
            </div>
          </section>
        ) : tab === 'schedule' ? (
          <section role="tabpanel" id="schedule-panel" aria-labelledby="schedule-tab">
            <ScheduleNavigator
              start={visibleDates[0] || ''}
              end={visibleDates.at(-1) || ''}
              page={page}
              totalDays={dates.length}
              onPage={setPage}
              onPay={() => setTab('pay')}
            />

            <div className="demo-table-wrap demo-schedule-desktop">
              <table className="demo-table">
                <thead>
                  <tr>
                    <th>{"Pracownik"}</th>
                    {visibleDates.map(d => (
                      <th key={d}>{dayLabel(d)}</th>
                    ))}
                    <th>{"Godziny / brutto"}</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(member => (
                    <tr key={member.id}>
                      <td>
                        {member.name}
                        <button
                          type="button"
                          className="demo-tour-link"
                          disabled={!rangeValid}
                          onClick={() => setFeature('Edycja grafiku')}
                        >
                          {" Zaplanuj zakres "}</button>
                      </td>
                      {visibleDates.map(d => {
                        const shift = shifts.find(s => s.member_id === member.id && s.date === d);
                        return (
                          <td key={d}>
                            <button
                              type="button"
                              className={'demo-shift ' + (!shift ? 'off' : shift.end_time < shift.start_time ? 'night' : '')}
                              onClick={() => setFeature('Edycja grafiku')}
                              aria-label={member.name + ' ' + d + ' — edytuj zmianę'}
                            >
                              {shift
                                ? shift.start_time.slice(0, 5) +
                                  '–' +
                                  shift.end_time.slice(0, 5) +
                                  (shift.end_time < shift.start_time ? ' (+1)' : '')
                                : 'Dodaj / wolne'}
                            </button>
                          </td>
                        );
                      })}
                      <td>
                        {num(stats(member).hours)} {" h "}<small className="block">{money(stats(member).pay)}</small>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="demo-schedule-mobile">
              {filtered.map(member => (
                <article className="demo-card" key={member.id}>
                  <div className="demo-person-top">
                    <Avatar member={member} />
                    <div>
                      <h2>{member.name}</h2>
                      <p>
                        {num(stats(member).hours)} {" h · "}{money(stats(member).pay)}
                      </p>
                    </div>
                  </div>
                  {visibleDates.map(d => {
                    const shift = shifts.find(s => s.member_id === member.id && s.date === d);
                    return (
                      <div className="demo-day-row" key={d}>
                        <span>{dayLabel(d)}</span>
                        <button
                          type="button"
                          className={'demo-shift ' + (!shift ? 'off' : '')}
                          onClick={() => setFeature('Edycja grafiku')}
                        >
                          {shift
                            ? shift.start_time.slice(0, 5) +
                              '–' +
                              shift.end_time.slice(0, 5) +
                              (shift.end_time < shift.start_time ? ' (+1)' : '')
                            : 'Dodaj zmianę'}
                        </button>
                      </div>
                    );
                  })}
                  <button
                    type="button"
                    disabled={!rangeValid}
                    className="demo-button mt-3"
                    onClick={() => setFeature('Edycja grafiku')}
                  >
                    {" Zaplanuj do 3 miesięcy "}</button>
                </article>
              ))}
            </div>

            {!filtered.length && (
              <div className="demo-empty">{"Dodaj pracowników w zakładce Zespół, aby przygotować grafik."}</div>
            )}

            <details className="staff-secondary-details">
              <summary>{"Podsumowanie obsady · cały zespół"}</summary>
              <div className="demo-coverage">
                {visibleDates.map(d => {
                  const daily = shifts.filter(s => s.date === d);
                  return (
                    <div key={d}>
                      {dayLabel(d)}
                      <strong>{daily.length} {" osób"}</strong>
                      <span>{num(daily.reduce((sum, s) => sum + shiftHours(s), 0))} {" h pracy"}</span>
                    </div>
                  );
                })}
              </div>
            </details>
          </section>
        ) : tab === 'pay' ? (
          <section role="tabpanel" id="pay-panel" aria-labelledby="pay-tab">
            <section className="demo-payroll staff-pay-tab" aria-labelledby="payroll-title">
              <div className="demo-section-head">
                <div>
                  <p className="demo-eyebrow">{"Godziny i stawki"}</p>
                  <h2 id="payroll-title">{"Zestawienie godzin i wynagrodzeń"}</h2>
                  <p>
                    {start} — {end} {" · cały zespół "}</p>
                </div>
                <button
                  type="button"
                  className="demo-button demo-button-secondary"
                  onClick={() => {
                    setRateOverrides({});
                    selectMonth('2026-10');
                  }}
                >
                  {" Resetuj zakres "}</button>
              </div>
              <details className="staff-payroll-method">
                <summary>{"Jak obliczamy wynagrodzenia?"}</summary>
                <p className="demo-muted">
                  {" Godzinowe: godziny po odjęciu przerw × stawka obowiązująca w dniu zmiany. Miesięczne: kwota roożona proporcjonalnie na dni kalendarzowe zatrudnienia w wybranym okresie. To plan kosztu brutto; bez składek, podatku, dodatków i rozliczeń nieobecności. "}</p>
              </details>
              <div className="demo-payroll-list">
                {members.map(member => {
                  const baseRate = rateOn(initialRates, member.id, end);
                  const currentValue =
                    rateOverrides[member.id] !== undefined
                      ? rateOverrides[member.id]
                      : String(baseRate?.rate ?? 0);
                  return (
                    <div className="demo-payroll-row" key={member.id}>
                      <div>
                        <strong>{member.name}</strong>
                        <small>{member.position}</small>
                      </div>
                      <div>
                        <strong>{num(stats(member).hours)} {" h"}</strong>
                        <small>{stats(member).days} {" dni pracy"}</small>
                      </div>
                      <label>
                        {baseRate?.pay_type === 'monthly' ? 'Stawka miesięczna' : 'Stawka godzinowa'}
                        <input
                          aria-label={'Stawka: ' + member.name}
                          className="demo-input"
                          type="number"
                          min="0"
                          max="100000"
                          step={baseRate?.pay_type === 'monthly' ? '100' : '0.5'}
                          value={currentValue}
                          onChange={event =>
                            setRateOverrides(prev => ({ ...prev, [member.id]: event.target.value }))
                          }
                        />
                      </label>
                      <div>
                        <strong>{money(stats(member).pay)}</strong>
                        <small>{"Wynagrodzenie brutto"}</small>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="demo-payroll-total">
                <span>
                  {members.length} {" pracowników · "}{start} — {end}
                </span>
                <strong>{num(totalHours)} {" h"}</strong>
                <strong>{money(totalPay)} {" brutto"}</strong>
              </div>
            </section>
          </section>
        ) : (
          <section role="tabpanel" id="hours-panel" aria-labelledby="hours-tab" className="hours-calc-panel">
            <div className="hours-kiosk-banner">
              <div className="hours-kiosk-banner-copy">
                <span className="hours-kiosk-badge">4-DIGIT PIN TIME CLOCK</span>
                <h2>{"Kalkulator godzin · Kod PIN (4 cyfry)"}</h2>
                <p>
                  {" Ustaw imię, zdjęcie i 4-cyfrowy kod PIN dla każdego pracownika, a następnie otwórz pełnoekranowy kiosk na tablecie lub telefonie w restauracji. "}</p>
              </div>
              <div className="hours-kiosk-banner-actions">
                <a
                  href="/clock/demo"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hours-kiosk-launch-btn"
                >
                  <Tablet size={17} />
                  <span>{"Otwórz kiosk w nowej karcie"}</span>
                  <ExternalLink size={15} />
                </a>
              </div>
            </div>
            <div className="hours-member-list">
              {filtered.map(member => (
                <article key={member.id} className="hours-member-card">
                  <div className="hours-member-main">
                    <div className="hours-member-identity">
                      <Avatar member={member} />
                      <div className="hours-member-meta">
                        <div className="hours-member-name-row">
                          <h4>{member.name}</h4>
                          <span className="hours-idle-badge">{member.position}</span>
                        </div>
                        <p className="demo-muted">{member.category}</p>
                      </div>
                    </div>
                    <div className="hours-pin-box">
                      <span className="hours-field-label">{"Kod PIN"}</span>
                      <code className="hours-pin-code">{demoPinsById.get(member.id) || '1420'}</code>
                    </div>
                    <div className="hours-data-box">
                      <span className="hours-field-label">{"Godziny"}</span>
                      <div className="hours-data-values">
                        <strong>{num(stats(member).hours)} {" h"}</strong>
                        <small>{stats(member).days} {" dni pracy"}</small>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        <DemoFooter />

        <button
          type="button"
          className="demo-button workspace-mobile-fab"
          onClick={() => setFeature('Dodawanie pracowników')}
        >
          <Plus size={16} /> {" Dodaj pracownika "}</button>
      </div>
      {feature && <SubscribeDialog feature={feature} onClose={() => setFeature(null)} />}
    </main>
  );
}
