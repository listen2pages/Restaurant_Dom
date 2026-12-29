'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  CheckCircle2,
  Clock,
  Delete,
  KeyRound,
  LogIn,
  LogOut,
  Maximize2,
  Minimize2,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import type { Locale } from '@/i18n/routing';
import type { KioskMember, KioskPayload } from '@/utils/staff/clock-server';
import { formatDurationMinutes } from '@/utils/staff/math';
import './pin-kiosk.css';

const COPY: Record<
  Locale,
  {
    subtitle: string;
    onShift: string;
    ready: string;
    noPin: string;
    noPinAlert: string;
    tapToStart: string;
    tapToEnd: string;
    today: string;
    fullscreen: string;
    exitFullscreen: string;
    refresh: string;
    searchPlaceholder: string;
    emptyTeam: string;
    enterPinTitle: string;
    clockInAction: string;
    clockOutAction: string;
    clear: string;
    cancel: string;
    checking: string;
    clockedInTitle: string;
    clockedOutTitle: string;
    startedAt: string;
    shiftLogged: string;
    wrongPinFallback: string;
    activeShiftSince: string;
    onShiftSummary: (n: number) => string;
  }
> = {
  en: {
    subtitle: '4-Digit PIN Time Clock',
    onShift: 'On shift',
    ready: 'Tap to clock in',
    noPin: 'PIN not set',
    noPinAlert: 'Ask your manager to assign a 4-digit PIN in Staff → Hours Calculator.',
    tapToStart: 'Tap your profile and enter your 4-digit PIN to clock in or out.',
    tapToEnd: 'Enter your 4-digit PIN to finish your shift',
    today: 'Today',
    fullscreen: 'Full screen',
    exitFullscreen: 'Exit full screen',
    refresh: 'Refresh',
    searchPlaceholder: 'Find your name…',
    emptyTeam: 'No employees added yet. Add staff members in the Hours Calculator setup tab.',
    enterPinTitle: 'Enter your 4-digit PIN',
    clockInAction: 'Clock In',
    clockOutAction: 'Clock Out',
    clear: 'Clear',
    cancel: 'Cancel',
    checking: 'Verifying PIN…',
    clockedInTitle: 'Shift started!',
    clockedOutTitle: 'Shift completed!',
    startedAt: 'Clocked in at',
    shiftLogged: 'Shift duration logged',
    wrongPinFallback: 'Incorrect PIN. Try again.',
    activeShiftSince: 'Active since',
    onShiftSummary: n => (n === 1 ? '1 person on shift' : `${n} people on shift`),
  },
  pl: {
    subtitle: 'Rejestrator godzin · Kod PIN',
    onShift: 'Na zmianie',
    ready: 'Kliknij, aby zacząć',
    noPin: 'Brak PIN-u',
    noPinAlert: 'Poproś managera o ustawienie 4-cyfrowego kodu PIN w zakładce Kalkulator godzin.',
    tapToStart: 'Wybierz swoje imię i wpisz 4-cyfrowy kod PIN, aby rozpocząć lub zakończyć zmianę.',
    tapToEnd: 'Wpisz 4-cyfrowy kod PIN, aby zakończyć zmianę',
    today: 'Dziś',
    fullscreen: 'Pełny ekran',
    exitFullscreen: 'Zamknij pełny ekran',
    refresh: 'Odśwież',
    searchPlaceholder: 'Znajdź swoje imię…',
    emptyTeam: 'Brak pracowników. Dodaj zespół w zakładce Kalkulator godzin.',
    enterPinTitle: 'Wpisz 4-cyfrowy kod PIN',
    clockInAction: 'Rozpocznij zmianę',
    clockOutAction: 'Zakończ zmianę',
    clear: 'Wyczyść',
    cancel: 'Anuluj',
    checking: 'Sprawdzanie PIN-u…',
    clockedInTitle: 'Zmiana rozpoczęta!',
    clockedOutTitle: 'Zmiana zakończona!',
    startedAt: 'Rozpoczęto o',
    shiftLogged: 'Zapisany czas zmiany',
    wrongPinFallback: 'Nieprawidłowy kod PIN. Spróbuj ponownie.',
    activeShiftSince: 'Na zmianie od',
    onShiftSummary: n => (n === 1 ? '1 osoba na zmianie' : `${n} osób na zmianie`),
  },
  ru: {
    subtitle: 'Учёт часов · 4-значный PIN',
    onShift: 'На смене',
    ready: 'Нажмите для входа',
    noPin: 'PIN не задан',
    noPinAlert: 'Попросите менеджера задать 4-значный PIN в разделе Калькулятор часов.',
    tapToStart: 'Выберите своё имя и введите 4-значный PIN, чтобы начать или завершить смену.',
    tapToEnd: 'Введите 4-значный PIN для завершения смены',
    today: 'Сегодня',
    fullscreen: 'Полный экран',
    exitFullscreen: 'Выйти из полного экрана',
    refresh: 'Обновить',
    searchPlaceholder: 'Найти имя…',
    emptyTeam: 'Сотрудники ещё не добавлены. Добавьте команду во вкладке Калькулятор часов.',
    enterPinTitle: 'Введите 4-значный PIN',
    clockInAction: 'Начать смену',
    clockOutAction: 'Завершить смену',
    clear: 'Сброс',
    cancel: 'Отмена',
    checking: 'Проверка PIN…',
    clockedInTitle: 'Смена начата!',
    clockedOutTitle: 'Смена завершена!',
    startedAt: 'Начало смены в',
    shiftLogged: 'Записано времени',
    wrongPinFallback: 'Неверный PIN. Попробуйте ещё раз.',
    activeShiftSince: 'На смене с',
    onShiftSummary: n => `На смене: ${n}`,
  },
};

function localWorkDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatClock(d: Date, locale: Locale): string {
  const tag = locale === 'pl' ? 'pl-PL' : locale === 'ru' ? 'ru-RU' : 'en-GB';
  return new Intl.DateTimeFormat(tag, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(d);
}

function formatShortTime(iso: string, locale: Locale): string {
  const tag = locale === 'pl' ? 'pl-PL' : locale === 'ru' ? 'ru-RU' : 'en-GB';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '--:--';
  return new Intl.DateTimeFormat(tag, {
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed);
}

function formatDateHeading(d: Date, locale: Locale): string {
  const tag = locale === 'pl' ? 'pl-PL' : locale === 'ru' ? 'ru-RU' : 'en-US';
  return new Intl.DateTimeFormat(tag, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d);
}

function elapsedMinutes(clockInIso: string, nowMs: number): number {
  const startMs = Date.parse(clockInIso);
  if (Number.isNaN(startMs) || nowMs < startMs) return 0;
  return Math.floor((nowMs - startMs) / 60000);
}

type ConfirmationState = {
  action: 'clock_in' | 'clock_out';
  memberName: string;
  clockInAt: string;
  durationMinutes?: number;
};

export default function PinKioskClient({
  initialPayload,
  token,
  initialLocale,
  demoPins,
}: {
  initialPayload: KioskPayload;
  token: string;
  initialLocale: Locale;
  demoPins?: Record<string, string>;
}) {
  const isDemo = Boolean(demoPins);
  const t = COPY[initialLocale] || COPY.en;
  const [payload, setPayload] = useState<KioskPayload>(initialPayload);
  const [now, setNow] = useState<Date>(() => new Date());
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<KioskMember | null>(null);
  const [pin, setPin] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [pinError, setPinError] = useState('');
  const [shake, setShake] = useState(false);
  const [confirmation, setConfirmation] = useState<ConfirmationState | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const refreshPayload = useCallback(async () => {
    if (isDemo) return;
    setRefreshing(true);
    try {
      const res = await fetch(`/api/staff/kiosk/${encodeURIComponent(token)}`, {
        cache: 'no-store',
      });
      if (res.ok) {
        const next = (await res.json()) as KioskPayload;
        setPayload(next);
      }
    } finally {
      setRefreshing(false);
    }
  }, [token, isDemo]);

  useEffect(() => {
    const tick = window.setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(tick);
  }, []);

  useEffect(() => {
    const sync = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void refreshPayload();
      }
    }, 30_000);
    return () => clearInterval(sync);
  }, [refreshPayload]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      /* Ignore fullscreen permission errors on iOS Safari. */
    }
  };

  const closeModal = useCallback(() => {
    setSelected(null);
    setPin('');
    setPinError('');
    setConfirmation(null);
  }, []);

  const submitPin = useCallback(
    async (member: KioskMember, code: string) => {
      if (demoPins) {
        const expected = demoPins[member.id];
        if (!expected || code !== expected) {
          setPinError(t.wrongPinFallback);
          setPin('');
          setShake(true);
          window.setTimeout(() => setShake(false), 420);
          return;
        }
        const nowDate = new Date();
        const nowIso = nowDate.toISOString();
        if (member.active_entry) {
          const mins = Math.max(1, elapsedMinutes(member.active_entry.clock_in_at, nowDate.getTime()));
          setPayload(prev => ({
            ...prev,
            members: prev.members.map(m =>
              m.id === member.id
                ? { ...m, active_entry: null, today_minutes: m.today_minutes + mins }
                : m,
            ),
          }));
          setConfirmation({
            action: 'clock_out',
            memberName: member.name,
            clockInAt: member.active_entry.clock_in_at,
            durationMinutes: mins,
          });
        } else {
          const entry = {
            id: 'demo-' + nowDate.getTime(),
            clock_in_at: nowIso,
            work_date: localWorkDate(nowDate),
          };
          setPayload(prev => ({
            ...prev,
            members: prev.members.map(m =>
              m.id === member.id ? { ...m, active_entry: entry } : m,
            ),
          }));
          setConfirmation({
            action: 'clock_in',
            memberName: member.name,
            clockInAt: nowIso,
          });
        }
        setPin('');
        window.setTimeout(() => {
          closeModal();
        }, 2600);
        return;
      }

      setSubmitting(true);
      setPinError('');
      try {
        const res = await fetch(`/api/staff/kiosk/${encodeURIComponent(token)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            member_id: member.id,
            pin: code,
            work_date: localWorkDate(new Date()),
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setPinError(data?.error || t.wrongPinFallback);
          setPin('');
          setShake(true);
          window.setTimeout(() => setShake(false), 420);
          return;
        }
        if (data.payload) {
          setPayload(data.payload);
        } else {
          void refreshPayload();
        }
        setConfirmation({
          action: data.action,
          memberName: data.memberName || member.name,
          clockInAt: data.entry?.clock_in_at || new Date().toISOString(),
          durationMinutes:
            typeof data.duration_minutes === 'number' ? data.duration_minutes : undefined,
        });
        setPin('');
        window.setTimeout(() => {
          closeModal();
        }, 2600);
      } catch {
        setPinError(t.wrongPinFallback);
        setPin('');
      } finally {
        setSubmitting(false);
      }
    },
    [demoPins, token, t.wrongPinFallback, refreshPayload, closeModal],
  );

  const pushDigit = useCallback(
    (digit: string) => {
      if (!selected || submitting || confirmation) return;
      if (!selected.has_pin) {
        setPinError(t.noPinAlert);
        return;
      }
      setPinError('');
      setPin(prev => {
        if (prev.length >= 4) return prev;
        const next = prev + digit;
        if (next.length === 4) {
          void submitPin(selected, next);
        }
        return next;
      });
    },
    [selected, submitting, confirmation, t.noPinAlert, submitPin],
  );

  const backspace = useCallback(() => {
    if (submitting || confirmation) return;
    setPin(prev => prev.slice(0, -1));
    setPinError('');
  }, [submitting, confirmation]);

  const clearPin = useCallback(() => {
    if (submitting || confirmation) return;
    setPin('');
    setPinError('');
  }, [submitting, confirmation]);

  // Support physical keyboard input inside the PIN modal
  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
        return;
      }
      if (/^[0-9]$/.test(event.key)) {
        event.preventDefault();
        pushDigit(event.key);
      } else if (event.key === 'Backspace') {
        event.preventDefault();
        backspace();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected, pushDigit, backspace, closeModal]);

  const activeCount = useMemo(
    () => payload.members.filter(m => Boolean(m.active_entry)).length,
    [payload.members],
  );

  const filteredMembers = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? payload.members.filter(
          m =>
            m.name.toLowerCase().includes(q) ||
            m.position.toLowerCase().includes(q) ||
            m.category.toLowerCase().includes(q),
        )
      : payload.members;
    // Show active (clocked-in) staff first, then alphabetical
    return [...list].sort((a, b) => {
      if (Boolean(a.active_entry) !== Boolean(b.active_entry)) {
        return a.active_entry ? -1 : 1;
      }
      return a.name.localeCompare(b.name);
    });
  }, [payload.members, query]);

  const nowMs = now.getTime();

  return (
    <div className="pin-kiosk">
      <header className="pin-kiosk-header">
        <div className="pin-kiosk-brand">
          <span className="pin-kiosk-logo" aria-hidden="true">
            <KeyRound size={22} />
          </span>
          <div>
            <h1>{payload.restaurantName}</h1>
            <p>
              <span>{t.subtitle}</span>
              <span className="pin-kiosk-sep">·</span>
              <span className="pin-kiosk-active-pill">
                <span className="pin-kiosk-dot" />
                {t.onShiftSummary(activeCount)}
              </span>
              {isDemo && (
                <span className="pin-kiosk-demo-pill">DEMO</span>
              )}
            </p>
          </div>
        </div>

        <div className="pin-kiosk-clock-block">
          <strong className="pin-kiosk-time" suppressHydrationWarning>
            {formatClock(now, initialLocale)}
          </strong>
          <span className="pin-kiosk-date" suppressHydrationWarning>
            {formatDateHeading(now, initialLocale)}
          </span>
        </div>

        <div className="pin-kiosk-header-actions">
          <button
            type="button"
            className="pin-kiosk-icon-btn"
            onClick={() => void refreshPayload()}
            disabled={refreshing}
            title={t.refresh}
          >
            <RefreshCw size={17} className={refreshing ? 'pin-kiosk-spin' : ''} />
            <span>{t.refresh}</span>
          </button>
          <button
            type="button"
            className="pin-kiosk-icon-btn pin-kiosk-fs-btn"
            onClick={() => void toggleFullscreen()}
            title={isFullscreen ? t.exitFullscreen : t.fullscreen}
          >
            {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
            <span>{isFullscreen ? t.exitFullscreen : t.fullscreen}</span>
          </button>
        </div>
      </header>

      <main className="pin-kiosk-main">
        <div className="pin-kiosk-toolbar">
          <p className="pin-kiosk-prompt">{t.tapToStart}</p>
          {payload.members.length > 6 && (
            <label className="pin-kiosk-search">
              <Search size={16} />
              <input
                type="search"
                placeholder={t.searchPlaceholder}
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
            </label>
          )}
        </div>

        {filteredMembers.length === 0 ? (
          <div className="pin-kiosk-empty">
            <Clock size={36} />
            <p>{t.emptyTeam}</p>
          </div>
        ) : (
          <div className="pin-kiosk-grid">
            {filteredMembers.map(member => {
              const isActive = Boolean(member.active_entry);
              const liveMins = member.active_entry
                ? elapsedMinutes(member.active_entry.clock_in_at, nowMs)
                : 0;
              return (
                <button
                  key={member.id}
                  type="button"
                  className={
                    'pin-kiosk-card ' +
                    (isActive ? 'is-active ' : '') +
                    (!member.has_pin ? 'is-no-pin' : '')
                  }
                  onClick={() => {
                    setSelected(member);
                    setPin('');
                    setPinError(member.has_pin ? '' : t.noPinAlert);
                    setConfirmation(null);
                  }}
                >
                  <div className="pin-kiosk-avatar-wrap">
                    {member.image_url ? (
                      <Image
                        unoptimized
                        src={member.image_url}
                        alt={member.name}
                        width={84}
                        height={84}
                        className="pin-kiosk-avatar"
                      />
                    ) : (
                      <span className="pin-kiosk-avatar pin-kiosk-avatar-fallback" aria-hidden="true">
                        {member.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                    {isActive && <span className="pin-kiosk-live-ring" aria-hidden="true" />}
                  </div>

                  <strong className="pin-kiosk-name">{member.name}</strong>
                  {(member.position || member.category) && (
                    <span className="pin-kiosk-role">
                      {[member.position, member.category].filter(Boolean).join(' · ')}
                    </span>
                  )}

                  {isActive ? (
                    <span className="pin-kiosk-badge is-live">
                      <span className="pin-kiosk-dot" />
                      {t.onShift} · {formatDurationMinutes(liveMins)}
                    </span>
                  ) : !member.has_pin ? (
                    <span className="pin-kiosk-badge is-muted">{t.noPin}</span>
                  ) : (
                    <span className="pin-kiosk-badge is-ready">
                      <KeyRound size={13} />
                      {t.ready}
                    </span>
                  )}

                  {member.today_minutes > 0 && !isActive && (
                    <span className="pin-kiosk-today">
                      {t.today}: {formatDurationMinutes(member.today_minutes)}
                    </span>
                  )}

                  {demoPins?.[member.id] && (
                    <span className="pin-kiosk-demo-hint">
                      Demo PIN: <strong>{demoPins[member.id]}</strong>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </main>

      {selected && (
        <div
          className="pin-kiosk-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pin-modal-name"
          onClick={e => {
            if (e.target === e.currentTarget && !submitting) closeModal();
          }}
        >
          <div className={'pin-kiosk-modal ' + (shake ? 'is-shaking' : '')}>
            <button
              type="button"
              className="pin-kiosk-close"
              aria-label={t.cancel}
              onClick={closeModal}
              disabled={submitting}
            >
              <X size={20} />
            </button>

            {confirmation ? (
              <div className="pin-kiosk-confirm">
                <span
                  className={
                    'pin-kiosk-confirm-icon ' +
                    (confirmation.action === 'clock_in' ? 'is-in' : 'is-out')
                  }
                >
                  <CheckCircle2 size={44} />
                </span>
                <h2>
                  {confirmation.action === 'clock_in'
                    ? t.clockedInTitle
                    : t.clockedOutTitle}
                </h2>
                <p className="pin-kiosk-confirm-name">{confirmation.memberName}</p>
                {confirmation.action === 'clock_in' ? (
                  <p className="pin-kiosk-confirm-meta">
                    {t.startedAt}{' '}
                    <strong>{formatShortTime(confirmation.clockInAt, initialLocale)}</strong>
                  </p>
                ) : (
                  <p className="pin-kiosk-confirm-meta">
                    {t.shiftLogged}:{' '}
                    <strong>
                      {formatDurationMinutes(confirmation.durationMinutes || 0)}
                    </strong>
                  </p>
                )}
              </div>
            ) : (
              <>
                <div className="pin-kiosk-modal-person">
                  {selected.image_url ? (
                    <Image
                      unoptimized
                      src={selected.image_url}
                      alt={selected.name}
                      width={68}
                      height={68}
                      className="pin-kiosk-avatar pin-kiosk-avatar-sm"
                    />
                  ) : (
                    <span className="pin-kiosk-avatar pin-kiosk-avatar-sm pin-kiosk-avatar-fallback">
                      {selected.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                  <div>
                    <h2 id="pin-modal-name">{selected.name}</h2>
                    {selected.active_entry ? (
                      <p className="pin-kiosk-modal-status is-out">
                        <LogOut size={14} />
                        {t.clockOutAction} · {t.activeShiftSince}{' '}
                        {formatShortTime(selected.active_entry.clock_in_at, initialLocale)} (
                        {formatDurationMinutes(
                          elapsedMinutes(selected.active_entry.clock_in_at, nowMs),
                        )}
                        )
                      </p>
                    ) : (
                      <p className="pin-kiosk-modal-status is-in">
                        <LogIn size={14} />
                        {t.clockInAction}
                      </p>
                    )}
                  </div>
                </div>

                <p className="pin-kiosk-pin-label">
                  {submitting
                    ? t.checking
                    : selected.active_entry
                      ? t.tapToEnd
                      : t.enterPinTitle}
                  {demoPins?.[selected.id] && (
                    <span className="pin-kiosk-modal-demo-pin">
                      {' '}· Demo PIN: <strong>{demoPins[selected.id]}</strong>
                    </span>
                  )}
                </p>

                <div className="pin-kiosk-dots" aria-live="polite">
                  {[0, 1, 2, 3].map(idx => (
                    <span
                      key={idx}
                      className={'pin-kiosk-dot-box ' + (pin.length > idx ? 'is-filled' : '')}
                    >
                      {pin.length > idx ? '•' : ''}
                    </span>
                  ))}
                </div>

                {pinError && (
                  <p role="alert" className="pin-kiosk-error">
                    {pinError}
                  </p>
                )}

                <div className="pin-kiosk-keypad">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(digit => (
                    <button
                      key={digit}
                      type="button"
                      className="pin-kiosk-key"
                      disabled={submitting || !selected.has_pin}
                      onClick={() => pushDigit(digit)}
                    >
                      {digit}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="pin-kiosk-key pin-kiosk-key-alt"
                    disabled={submitting || !pin.length}
                    onClick={clearPin}
                  >
                    {t.clear}
                  </button>
                  <button
                    type="button"
                    className="pin-kiosk-key"
                    disabled={submitting || !selected.has_pin}
                    onClick={() => pushDigit('0')}
                  >
                    0
                  </button>
                  <button
                    type="button"
                    className="pin-kiosk-key pin-kiosk-key-alt"
                    disabled={submitting || !pin.length}
                    onClick={backspace}
                    aria-label="Backspace"
                  >
                    <Delete size={22} />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
