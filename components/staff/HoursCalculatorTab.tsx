'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  Shuffle,
  Tablet,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { useLocale } from '@/i18n/navigation';
import { useRegionalSettings } from '@/i18n/useRegionalSettings';
import { formatMoney, getCurrency, getSettings } from '@/utils/global-settings';
import { today } from '@/utils/workspace/dates';
import {
  entryMinutes,
  formatDurationMinutes,
  rateOn,
  type Member,
  type PayRate,
  type StaffClockSettings,
  type StaffTimeEntry,
} from '@/utils/staff/math';

export type StaffClockData = {
  userId: string;
  settings: StaffClockSettings;
  kioskPath: string;
  members: Member[];
  entries: StaffTimeEntry[];
};

const COPY = {
  en: {
    badge: '4-DIGIT PIN TIME CLOCK · PRIVATE TO YOUR RESTAURANT',
    bannerTitle: '4-Digit PIN Hours Calculator',
    bannerDesc:
      'Set a name, avatar, and 4-digit PIN for each employee below. Open the full-screen kiosk on a tablet or mobile — staff tap their photo and enter their 4-digit PIN to clock in and out automatically.',
    openKiosk: 'Open Kiosk in New Tab',
    copyLink: 'Copy Kiosk Link',
    copied: 'Link copied!',
    kioskActive: 'Kiosk Active',
    kioskPaused: 'Kiosk Paused',
    resetLink: 'Reset Link',
    resetConfirm: 'Generate a new private link? The previous tablet link will stop working.',
    restaurantLabel: 'Kiosk Display Name',
    saveName: 'Save',
    kpiActive: 'Currently on shift',
    kpiActiveSub: 'Live clock-in status',
    kpiHours: 'PIN-tracked hours',
    kpiShifts: (n: number) => `${n} shift${n === 1 ? '' : 's'} logged`,
    kpiPins: 'PIN codes ready',
    kpiPinsSub: 'Employees ready for tablet clock-in',
    setupHeading: 'Employee Setup & Tracked Hours',
    setupSub: 'Manage each employee’s photo, 4-digit PIN code, and logged shift hours.',
    addEmployee: 'Add Employee + PIN',
    onShift: 'On shift',
    clockedOut: 'Clocked out',
    pinLabel: '4-Digit PIN',
    pinNotSet: 'PIN not set',
    setPin: 'Set PIN',
    editPin: 'Change',
    savePin: 'Save PIN',
    cancel: 'Cancel',
    randomPin: 'Random',
    showPin: 'Show PIN',
    hidePin: 'Hide PIN',
    hoursInPeriod: 'Hours in period',
    estPay: 'Est. gross pay',
    shiftsCount: (n: number) => `${n} punch${n === 1 ? '' : 'es'}`,
    editProfile: 'Edit profile / photo',
    clockOutNow: 'Clock Out',
    clockInNow: 'Clock In',
    viewLogs: (n: number) => `Shift logs (${n})`,
    hideLogs: 'Hide logs',
    noLogs: 'No PIN clock-in records in the selected date range yet.',
    colDate: 'Date',
    colIn: 'Clock In',
    colOut: 'Clock Out',
    colDuration: 'Duration',
    colSource: 'Source',
    sourceKiosk: 'PIN Kiosk',
    sourceManual: 'Manual',
    activeNow: 'Active now',
    deleteEntry: 'Delete',
    deleteConfirm: 'Delete this time entry?',
    emptyTeam: 'No employees yet. Add your first employee with a photo and 4-digit PIN to get started.',
    modalTitle: 'Add Employee for PIN Clock',
    nameLabel: 'Employee Name',
    namePlaceholder: 'e.g. Alex Morgan',
    positionLabel: 'Role / Position',
    positionPlaceholder: 'e.g. Server, Cook, Bartender',
    deptLabel: 'Department',
    deptPlaceholder: 'e.g. Floor, Kitchen, Bar',
    rateLabel: 'Hourly Rate (optional)',
    pinFieldLabel: '4-Digit PIN Code',
    photoLabel: 'Avatar / Photo (optional)',
    uploadingPhoto: 'Uploading photo…',
    removePhoto: 'Remove photo',
    createEmployee: 'Save Employee & PIN',
    saving: 'Saving…',
    pinValidation: 'PIN must be exactly 4 digits (0–9).',
    savedNotice: 'Saved to Supabase.',
  },
  pl: {
    badge: 'REJESTRATOR GODZIN PIN · PRYWATNY DLA TWOJEJ RESTAURACJI',
    bannerTitle: 'Kalkulator godzin · Kod PIN (4 cyfry)',
    bannerDesc:
      'Ustaw imię, zdjęcie i 4-cyfrowy kod PIN dla każdego pracownika poniżej. Otwórz ekran kiosku w nowej karcie na tablecie lub telefonie — pracownicy klikają swoje zdjęcie i wpisują kod PIN.',
    openKiosk: 'Otwórz kiosk w nowej karcie',
    copyLink: 'Kopiuj link kiosku',
    copied: 'Skopiowano!',
    kioskActive: 'Kiosk aktywny',
    kioskPaused: 'Kiosk wstrzymany',
    resetLink: 'Nowy link',
    resetConfirm: 'Wygenerować nowy prywatny link? Poprzedni link na tablecie przestanie działać.',
    restaurantLabel: 'Nazwa na ekranie kiosku',
    saveName: 'Zapisz',
    kpiActive: 'Obecnie na zmianie',
    kpiActiveSub: 'Status odbić na żywo',
    kpiHours: 'Godziny z rejestratora PIN',
    kpiShifts: (n: number) => `${n} zapisanych zmian`,
    kpiPins: 'Skonfigurowane kody PIN',
    kpiPinsSub: 'Pracownicy gotowi do odbijania na tablecie',
    setupHeading: 'Konfiguracja zespołu i zapisane godziny',
    setupSub: 'Zarządzaj zdjęciem, 4-cyfrowym kodem PIN oraz godzinami pracy każdej osoby.',
    addEmployee: 'Dodaj pracownika + PIN',
    onShift: 'Na zmianie',
    clockedOut: 'Poza zmianą',
    pinLabel: 'Kod PIN (4 cyfry)',
    pinNotSet: 'Brak PIN-u',
    setPin: 'Ustaw PIN',
    editPin: 'Zmień',
    savePin: 'Zapisz PIN',
    cancel: 'Anuluj',
    randomPin: 'Losuj',
    showPin: 'Pokaż PIN',
    hidePin: 'Ukryj PIN',
    hoursInPeriod: 'Godziny w okresie',
    estPay: 'Szac. płaca brutto',
    shiftsCount: (n: number) => `${n} odbić`,
    editProfile: 'Edytuj profil / zdjęcie',
    clockOutNow: 'Zakończ zmianę',
    clockInNow: 'Rozpocznij',
    viewLogs: (n: number) => `Historia odbić (${n})`,
    hideLogs: 'Ukryj historię',
    noLogs: 'Brak zapisanych odbić PIN w wybranym zakresie dat.',
    colDate: 'Data',
    colIn: 'Wejście',
    colOut: 'Wyjście',
    colDuration: 'Czas',
    colSource: 'Źródło',
    sourceKiosk: 'Kiosk PIN',
    sourceManual: 'Ręcznie',
    activeNow: 'Trwa teraz',
    deleteEntry: 'Usuń',
    deleteConfirm: 'Usunąć ten wpis czasu pracy?',
    emptyTeam: 'Brak pracowników. Dodaj pierwszą osobę ze zdjęciem i 4-cyfrowym kodem PIN.',
    modalTitle: 'Dodaj pracownika do rejestratora PIN',
    nameLabel: 'Imię i nazwisko',
    namePlaceholder: 'np. Anna Kowalska',
    positionLabel: 'Stanowisko',
    positionPlaceholder: 'np. Kelner, Kucharz, Barman',
    deptLabel: 'Dział',
    deptPlaceholder: 'np. Sala, Kuchnia, Bar',
    rateLabel: 'Stawka godzinowa (opcjonalnie)',
    pinFieldLabel: '4-cyfrowy kod PIN',
    photoLabel: 'Zdjęcie / Avatar (opcjonalnie)',
    uploadingPhoto: 'Przesyłanie zdjęcia…',
    removePhoto: 'Usuń zdjęcie',
    createEmployee: 'Zapisz pracownika i PIN',
    saving: 'Zapisywanie…',
    pinValidation: 'Kod PIN musi składać się z dokładnie 4 cyfr (0–9).',
    savedNotice: 'Zapisano w Supabase.',
  },
  ru: {
    badge: 'УЧЁТ ЧАСОВ ПО PIN-КОДУ · ПРИВАТНО ДЛЯ ВАШЕГО РЕСТОРАНА',
    bannerTitle: 'Калькулятор часов · 4-значный PIN',
    bannerDesc:
      'Задайте имя, фото и 4-значный PIN для каждого сотрудника ниже. Откройте полноэкранный киоск в новой вкладке на планшете или телефоне — сотрудники нажимают на своё фото и вводят PIN.',
    openKiosk: 'Открыть киоск в новой вкладке',
    copyLink: 'Копировать ссылку',
    copied: 'Скопировано!',
    kioskActive: 'Киоск активен',
    kioskPaused: 'Киоск на паузе',
    resetLink: 'Сбросить ссылку',
    resetConfirm: 'Создать новую приватную ссылку? Предыдущая ссылка на планшете перестанет работать.',
    restaurantLabel: 'Название на экране киоска',
    saveName: 'Сохранить',
    kpiActive: 'Сейчас на смене',
    kpiActiveSub: 'Статус в реальном времени',
    kpiHours: 'Часы по PIN-учёту',
    kpiShifts: (n: number) => `Записано смен: ${n}`,
    kpiPins: 'PIN-коды настроены',
    kpiPinsSub: 'Сотрудники готовы к входу на планшете',
    setupHeading: 'Настройка команды и учтённые часы',
    setupSub: 'Управляйте фото, 4-значным PIN-кодом и отработанными часами каждого сотрудника.',
    addEmployee: 'Добавить сотрудника + PIN',
    onShift: 'На смене',
    clockedOut: 'Не на смене',
    pinLabel: '4-значный PIN',
    pinNotSet: 'PIN не задан',
    setPin: 'Задать PIN',
    editPin: 'Изменить',
    savePin: 'Сохранить PIN',
    cancel: 'Отмена',
    randomPin: 'Случайный',
    showPin: 'Показать PIN',
    hidePin: 'Скрыть PIN',
    hoursInPeriod: 'Часы за период',
    estPay: 'Расчётная оплата',
    shiftsCount: (n: number) => `Смен: ${n}`,
    editProfile: 'Профиль / фото',
    clockOutNow: 'Завершить смену',
    clockInNow: 'Начать смену',
    viewLogs: (n: number) => `История смен (${n})`,
    hideLogs: 'Скрыть историю',
    noLogs: 'Нет записей по PIN за выбранный период.',
    colDate: 'Дата',
    colIn: 'Вход',
    colOut: 'Выход',
    colDuration: 'Время',
    colSource: 'Источник',
    sourceKiosk: 'PIN Киоск',
    sourceManual: 'Вручную',
    activeNow: 'Идёт сейчас',
    deleteEntry: 'Удалить',
    deleteConfirm: 'Удалить эту запись времени?',
    emptyTeam: 'Сотрудников пока нет. Добавьте первого сотрудника с фото и 4-значным PIN.',
    modalTitle: 'Добавить сотрудника для PIN-учёта',
    nameLabel: 'Имя сотрудника',
    namePlaceholder: 'напр. Алексей Смирнов',
    positionLabel: 'Должность',
    positionPlaceholder: 'напр. Официант, Повар, Бармен',
    deptLabel: 'Отдел',
    deptPlaceholder: 'напр. Зал, Кухня, Бар',
    rateLabel: 'Ставка в час (необязательно)',
    pinFieldLabel: '4-значный PIN-код',
    photoLabel: 'Фото / Аватар (необязательно)',
    uploadingPhoto: 'Загрузка фото…',
    removePhoto: 'Удалить фото',
    createEmployee: 'Сохранить сотрудника и PIN',
    saving: 'Сохранение…',
    pinValidation: 'PIN должен состоять ровно из 4 цифр (0–9).',
    savedNotice: 'Сохранено в Supabase.',
  },
} as const;

function randomFourDigitPin(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function formatTimeStamp(iso: string | null, localeTag: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat(localeTag, { hour: '2-digit', minute: '2-digit' }).format(d);
}

export default function HoursCalculatorTab({
  clockData,
  loading,
  rates,
  start,
  end,
  query,
  onRefresh,
  onEditMember,
}: {
  clockData: StaffClockData | null;
  loading: boolean;
  rates: PayRate[];
  start: string;
  end: string;
  query: string;
  onRefresh: () => void;
  onEditMember: (member: Member) => void;
}) {
  useRegionalSettings();
  const locale = useLocale();
  const t = COPY[locale] || COPY.en;
  const localeTag = locale === 'pl' ? 'pl-PL' : locale === 'ru' ? 'ru-RU' : 'en-GB';

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [revealedPins, setRevealedPins] = useState<Record<string, boolean>>({});
  const [editingPinId, setEditingPinId] = useState<string | null>(null);
  const [pinDraft, setPinDraft] = useState('');
  const [expandedLogs, setExpandedLogs] = useState<Record<string, boolean>>({});
  const [busyKey, setBusyKey] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [copied, setCopied] = useState(false);

  // Kiosk restaurant display name edit
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');

  // Quick Add Employee modal (name + avatar + 4-digit PIN)
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPosition, setNewPosition] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [newRate, setNewRate] = useState('');
  const [newPin, setNewPin] = useState('');
  const [newImagePath, setNewImagePath] = useState<string | null>(null);
  const [newImageUrl, setNewImageUrl] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 15_000);
    return () => clearInterval(timer);
  }, []);

  const members = useMemo(() => clockData?.members || [], [clockData?.members]);
  const entries = useMemo(() => clockData?.entries || [], [clockData?.entries]);
  const settings = clockData?.settings || null;
  const kioskPath = clockData?.kioskPath || '';

  const filteredMembers = useMemo(() => {
    const q = query.trim().toLocaleLowerCase(localeTag);
    if (!q) return members;
    return members.filter(m =>
      `${m.name} ${m.position} ${m.category}`.toLocaleLowerCase(localeTag).includes(q),
    );
  }, [members, query, localeTag]);

  const entriesByMember = useMemo(() => {
    const map = new Map<string, StaffTimeEntry[]>();
    for (const entry of entries) {
      const list = map.get(entry.member_id) || [];
      list.push(entry);
      map.set(entry.member_id, list);
    }
    return map;
  }, [entries]);

  const periodStats = useMemo(() => {
    let totalMinutes = 0;
    let totalPunches = 0;
    let activeNow = 0;
    const perMember = new Map<
      string,
      {
        activeEntry: StaffTimeEntry | null;
        periodEntries: StaffTimeEntry[];
        minutes: number;
      }
    >();

    for (const m of members) {
      const all = entriesByMember.get(m.id) || [];
      const activeEntry = all.find(e => e.clock_out_at === null) || null;
      if (activeEntry) activeNow++;
      const periodEntries = all.filter(
        e => (e.work_date >= start && e.work_date <= end) || e.clock_out_at === null,
      );
      const mins = periodEntries.reduce((sum, e) => sum + entryMinutes(e, nowMs), 0);
      totalMinutes += mins;
      totalPunches += periodEntries.length;
      perMember.set(m.id, { activeEntry, periodEntries, minutes: mins });
    }

    const pinReadyCount = members.filter(m => Boolean(m.pin_code)).length;
    return { totalMinutes, totalPunches, activeNow, pinReadyCount, perMember };
  }, [members, entriesByMember, start, end, nowMs]);

  async function postClock(payload: Record<string, unknown>, key: string) {
    setBusyKey(key);
    setError('');
    setNotice('');
    try {
      const res = await fetch('/api/staff/clock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Request failed');
      setNotice(t.savedNotice);
      onRefresh();
      return data;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save error');
      return null;
    } finally {
      setBusyKey('');
    }
  }

  async function deleteTimeEntry(id: string) {
    if (!window.confirm(t.deleteConfirm)) return;
    setBusyKey('del-' + id);
    setError('');
    try {
      const res = await fetch('/api/staff/clock', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Delete failed');
      onRefresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete error');
    } finally {
      setBusyKey('');
    }
  }

  async function savePin(memberId: string) {
    const cleaned = pinDraft.replace(/\D/g, '').slice(0, 4);
    if (cleaned.length > 0 && cleaned.length !== 4) {
      setError(t.pinValidation);
      return;
    }
    const ok = await postClock(
      { action: 'set_pin', member_id: memberId, pin_code: cleaned || null },
      'pin-' + memberId,
    );
    if (ok) {
      setEditingPinId(null);
      setPinDraft('');
    }
  }

  async function handleCopyLink() {
    if (!kioskPath) return;
    const fullUrl =
      typeof window !== 'undefined' ? window.location.origin + kioskPath : kioskPath;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* Ignore clipboard errors */
    }
  }

  async function handleQuickAdd(e: React.FormEvent) {
    e.preventDefault();
    const cleanedPin = newPin.replace(/\D/g, '').slice(0, 4);
    if (cleanedPin.length !== 4) {
      setError(t.pinValidation);
      return;
    }
    const ok = await postClock(
      {
        action: 'quick_add_member',
        name: newName.trim(),
        position: newPosition.trim() || 'Staff',
        category: newCategory.trim() || 'Floor',
        employed_on: today(getSettings().timeZone),
        image_path: newImagePath,
        pin_code: cleanedPin,
        rate: newRate ? Number(newRate) : 0,
      },
      'quick-add',
    );
    if (ok) {
      setAddOpen(false);
      setNewName('');
      setNewPosition('');
      setNewCategory('');
      setNewRate('');
      setNewPin('');
      setNewImagePath(null);
      setNewImageUrl(null);
    }
  }

  async function handlePhotoUpload(file: File) {
    setUploadingPhoto(true);
    setError('');
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await fetch('/api/workspace-images', { method: 'POST', body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Upload failed');
      setNewImagePath(data.path);
      setNewImageUrl(data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload error');
    } finally {
      setUploadingPhoto(false);
    }
  }

  if (loading && !clockData) {
    return (
      <section role="tabpanel" id="hours-panel" aria-labelledby="hours-tab">
        <div className="workspace-loading-shell">Loading Hours Calculator…</div>
      </section>
    );
  }

  return (
    <section
      role="tabpanel"
      id="hours-panel"
      aria-labelledby="hours-tab"
      className="hours-calc-panel"
    >
      {/* ── KIOSK LAUNCHER BANNER ── */}
      <div className="hours-kiosk-banner">
        <div className="hours-kiosk-banner-copy">
          <span className="hours-kiosk-badge">
            <ShieldCheck size={13} />
            {t.badge}
          </span>
          <h2>{t.bannerTitle}</h2>
          <p>{t.bannerDesc}</p>

          <div className="hours-kiosk-name-row">
            {editingName ? (
              <form
                className="hours-kiosk-name-form"
                onSubmit={async e => {
                  e.preventDefault();
                  const ok = await postClock(
                    { action: 'update_settings', restaurant_name: nameDraft },
                    'save-name',
                  );
                  if (ok) setEditingName(false);
                }}
              >
                <input
                  type="text"
                  maxLength={120}
                  value={nameDraft}
                  onChange={e => setNameDraft(e.target.value)}
                  placeholder={t.restaurantLabel}
                  aria-label={t.restaurantLabel}
                />
                <button type="submit" disabled={busyKey === 'save-name'}>
                  {t.saveName}
                </button>
                <button type="button" onClick={() => setEditingName(false)}>
                  <X size={14} />
                </button>
              </form>
            ) : (
              <button
                type="button"
                className="hours-kiosk-name-pill"
                onClick={() => {
                  setNameDraft(settings?.restaurant_name || '');
                  setEditingName(true);
                }}
              >
                <Tablet size={13} />
                <span>
                  {t.restaurantLabel}:{' '}
                  <strong>{settings?.restaurant_name || 'Restaurant Dom'}</strong>
                </span>
                <Pencil size={12} />
              </button>
            )}
          </div>
        </div>

        <div className="hours-kiosk-banner-actions">
          {kioskPath && (
            <a
              href={kioskPath}
              target="_blank"
              rel="noopener noreferrer"
              className="hours-kiosk-launch-btn"
            >
              <Tablet size={17} />
              <span>{t.openKiosk}</span>
              <ExternalLink size={15} />
            </a>
          )}
          <div className="hours-kiosk-sub-actions">
            <button
              type="button"
              className="hours-kiosk-ghost-btn"
              onClick={handleCopyLink}
              disabled={!kioskPath}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? t.copied : t.copyLink}</span>
            </button>
            <button
              type="button"
              className="hours-kiosk-ghost-btn"
              disabled={busyKey === 'toggle-active'}
              onClick={() =>
                void postClock(
                  { action: 'update_settings', is_active: !(settings?.is_active ?? true) },
                  'toggle-active',
                )
              }
            >
              <span
                className={
                  'hours-status-dot ' + (settings?.is_active === false ? 'is-off' : 'is-on')
                }
              />
              <span>{settings?.is_active === false ? t.kioskPaused : t.kioskActive}</span>
            </button>
            <button
              type="button"
              className="hours-kiosk-ghost-btn"
              disabled={busyKey === 'regen'}
              onClick={() => {
                if (window.confirm(t.resetConfirm)) {
                  void postClock({ action: 'regenerate_token' }, 'regen');
                }
              }}
            >
              <RefreshCw size={14} />
              <span>{t.resetLink}</span>
            </button>
          </div>
        </div>
      </div>

      {error && (
        <p role="alert" className="demo-error my-3">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="demo-muted my-2">
          {notice}
        </p>
      )}

      {/* ── SUMMARY KPIS ── */}
      <div className="demo-kpis hours-kpis">
        <div className="demo-kpi demo-kpi-feature">
          <span>{t.kpiActive}</span>
          <strong>{periodStats.activeNow}</strong>
          <small>{t.kpiActiveSub}</small>
        </div>
        <div className="demo-kpi">
          <span>{t.kpiHours}</span>
          <strong>{formatDurationMinutes(periodStats.totalMinutes)}</strong>
          <small>
            {start} — {end} · {t.kpiShifts(periodStats.totalPunches)}
          </small>
        </div>
        <div className="demo-kpi">
          <span>{t.kpiPins}</span>
          <strong>
            {periodStats.pinReadyCount} / {members.length}
          </strong>
          <small>{t.kpiPinsSub}</small>
        </div>
      </div>

      {/* ── SETUP & HOURS LIST ── */}
      <div className="hours-setup-head">
        <div>
          <h3>{t.setupHeading}</h3>
          <p className="demo-muted">{t.setupSub}</p>
        </div>
        <button
          type="button"
          className="demo-button"
          onClick={() => {
            setError('');
            setNewPin(randomFourDigitPin());
            setAddOpen(true);
          }}
        >
          <UserPlus size={15} />
          <span>{t.addEmployee}</span>
        </button>
      </div>

      {filteredMembers.length === 0 ? (
        <div className="demo-empty">{t.emptyTeam}</div>
      ) : (
        <div className="hours-member-list">
          {filteredMembers.map(member => {
            const mStat = periodStats.perMember.get(member.id) || {
              activeEntry: null,
              periodEntries: [],
              minutes: 0,
            };
            const isEditingThisPin = editingPinId === member.id;
            const isRevealed = Boolean(revealedPins[member.id]);
            const logsOpen = Boolean(expandedLogs[member.id]);
            const rate = rateOn(rates, member.id, end);
            const estGross =
              rate && rate.pay_type === 'hourly'
                ? Math.round(((mStat.minutes / 60) * rate.rate + Number.EPSILON) * 100) / 100
                : null;
            const activeMinutes = mStat.activeEntry
              ? entryMinutes(mStat.activeEntry, nowMs)
              : 0;

            return (
              <article
                key={member.id}
                className={
                  'hours-member-card ' + (mStat.activeEntry ? 'is-live-shift' : '')
                }
              >
                <div className="hours-member-main">
                  {/* Profile: Avatar + Name */}
                  <div className="hours-member-identity">
                    <button
                      type="button"
                      className="hours-avatar-btn"
                      title={t.editProfile}
                      onClick={() => onEditMember(member)}
                    >
                      {member.image_url ? (
                        <Image
                          unoptimized
                          src={member.image_url}
                          alt={member.name}
                          width={52}
                          height={52}
                          className="hours-avatar-img"
                        />
                      ) : (
                        <span className="hours-avatar-fallback" aria-hidden="true">
                          {member.name.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </button>
                    <div className="hours-member-meta">
                      <div className="hours-member-name-row">
                        <h4>{member.name}</h4>
                        {mStat.activeEntry ? (
                          <span className="hours-live-badge">
                            <span className="staff-live-mini-dot" />
                            {t.onShift} · {formatDurationMinutes(activeMinutes)}
                          </span>
                        ) : (
                          <span className="hours-idle-badge">{t.clockedOut}</span>
                        )}
                      </div>
                      <p className="demo-muted">
                        {[member.position, member.category].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                  </div>

                  {/* 4-Digit PIN Setup Control */}
                  <div className="hours-pin-box">
                    <span className="hours-field-label">
                      <KeyRound size={12} /> {t.pinLabel}
                    </span>
                    {isEditingThisPin ? (
                      <div className="hours-pin-edit-row">
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={4}
                          className="demo-input hours-pin-input"
                          placeholder="0000"
                          value={pinDraft}
                          onChange={e =>
                            setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 4))
                          }
                          autoFocus
                        />
                        <button
                          type="button"
                          className="demo-button demo-button-secondary"
                          title={t.randomPin}
                          onClick={() => setPinDraft(randomFourDigitPin())}
                        >
                          <Shuffle size={14} />
                        </button>
                        <button
                          type="button"
                          className="demo-button"
                          disabled={busyKey === 'pin-' + member.id}
                          onClick={() => void savePin(member.id)}
                        >
                          {t.savePin}
                        </button>
                        <button
                          type="button"
                          className="demo-button demo-button-secondary"
                          onClick={() => {
                            setEditingPinId(null);
                            setPinDraft('');
                          }}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <div className="hours-pin-display-row">
                        {member.pin_code ? (
                          <>
                            <code className="hours-pin-code">
                              {isRevealed ? member.pin_code : '••••'}
                            </code>
                            <button
                              type="button"
                              className="hours-icon-mini"
                              aria-label={isRevealed ? t.hidePin : t.showPin}
                              title={isRevealed ? t.hidePin : t.showPin}
                              onClick={() =>
                                setRevealedPins(prev => ({
                                  ...prev,
                                  [member.id]: !prev[member.id],
                                }))
                              }
                            >
                              {isRevealed ? <EyeOff size={14} /> : <Eye size={14} />}
                            </button>
                          </>
                        ) : (
                          <span className="hours-pin-missing">{t.pinNotSet}</span>
                        )}
                        <button
                          type="button"
                          className="demo-button demo-button-secondary hours-mini-btn"
                          onClick={() => {
                            setEditingPinId(member.id);
                            setPinDraft(member.pin_code || randomFourDigitPin());
                          }}
                        >
                          {member.pin_code ? t.editPin : t.setPin}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Hours Data Summary */}
                  <div className="hours-data-box">
                    <span className="hours-field-label">
                      <Clock size={12} /> {t.hoursInPeriod}
                    </span>
                    <div className="hours-data-values">
                      <strong>{formatDurationMinutes(mStat.minutes)}</strong>
                      <small>
                        {(mStat.minutes / 60).toLocaleString(localeTag, {
                          maximumFractionDigits: 2,
                        })}{' '}
                        h · {t.shiftsCount(mStat.periodEntries.length)}
                      </small>
                      {estGross !== null && (
                        <small className="hours-est-pay">
                          {t.estPay}: {formatMoney(estGross, getCurrency(), localeTag)}
                        </small>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="hours-member-actions">
                    {mStat.activeEntry ? (
                      <button
                        type="button"
                        className="demo-button hours-clockout-btn"
                        disabled={busyKey === 'out-' + mStat.activeEntry.id}
                        onClick={() =>
                          void postClock(
                            { action: 'manual_clock_out', entry_id: mStat.activeEntry!.id },
                            'out-' + mStat.activeEntry!.id,
                          )
                        }
                      >
                        <LogOut size={14} />
                        <span>{t.clockOutNow}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="demo-button demo-button-secondary"
                        disabled={busyKey === 'in-' + member.id}
                        onClick={() =>
                          void postClock(
                            {
                              action: 'manual_clock_in',
                              member_id: member.id,
                              work_date: today(getSettings().timeZone),
                            },
                            'in-' + member.id,
                          )
                        }
                      >
                        <LogIn size={14} />
                        <span>{t.clockInNow}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      className="demo-button demo-button-secondary"
                      onClick={() => onEditMember(member)}
                      title={t.editProfile}
                    >
                      <Pencil size={13} />
                    </button>

                    <button
                      type="button"
                      className="demo-button demo-button-secondary"
                      onClick={() =>
                        setExpandedLogs(prev => ({
                          ...prev,
                          [member.id]: !prev[member.id],
                        }))
                      }
                    >
                      <span>
                        {logsOpen
                          ? t.hideLogs
                          : t.viewLogs(mStat.periodEntries.length)}
                      </span>
                      {logsOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                  </div>
                </div>

                {/* Expandable Shift Punch Logs */}
                {logsOpen && (
                  <div className="hours-logs-drawer">
                    {mStat.periodEntries.length === 0 ? (
                      <p className="demo-muted">{t.noLogs}</p>
                    ) : (
                      <div className="hours-logs-table-wrap">
                        <table className="hours-logs-table">
                          <thead>
                            <tr>
                              <th>{t.colDate}</th>
                              <th>{t.colIn}</th>
                              <th>{t.colOut}</th>
                              <th>{t.colDuration}</th>
                              <th>{t.colSource}</th>
                              <th aria-label={t.deleteEntry} />
                            </tr>
                          </thead>
                          <tbody>
                            {mStat.periodEntries.map(entry => {
                              const mins = entryMinutes(entry, nowMs);
                              return (
                                <tr key={entry.id}>
                                  <td>{entry.work_date}</td>
                                  <td>{formatTimeStamp(entry.clock_in_at, localeTag)}</td>
                                  <td>
                                    {entry.clock_out_at ? (
                                      formatTimeStamp(entry.clock_out_at, localeTag)
                                    ) : (
                                      <span className="hours-live-badge">{t.activeNow}</span>
                                    )}
                                  </td>
                                  <td>
                                    <strong>{formatDurationMinutes(mins)}</strong>
                                  </td>
                                  <td>
                                    <span className="hours-source-pill">
                                      {entry.source === 'pin_kiosk'
                                        ? t.sourceKiosk
                                        : t.sourceManual}
                                    </span>
                                  </td>
                                  <td>
                                    <button
                                      type="button"
                                      className="hours-delete-entry-btn"
                                      disabled={busyKey === 'del-' + entry.id}
                                      onClick={() => void deleteTimeEntry(entry.id)}
                                      title={t.deleteEntry}
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* ── QUICK ADD EMPLOYEE + PHOTO + 4-DIGIT PIN MODAL ── */}
      {addOpen && (
        <div
          className="hours-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="hours-add-title"
          onClick={e => {
            if (e.target === e.currentTarget && busyKey !== 'quick-add') setAddOpen(false);
          }}
        >
          <div className="hours-modal">
            <div className="hours-modal-head">
              <h3 id="hours-add-title">{t.modalTitle}</h3>
              <button
                type="button"
                className="demo-icon-button"
                onClick={() => setAddOpen(false)}
                disabled={busyKey === 'quick-add'}
              >
                <X size={17} />
              </button>
            </div>
            <form onSubmit={handleQuickAdd} className="hours-modal-form">
              <div className="hours-modal-grid">
                <label>
                  {t.nameLabel} *
                  <input
                    required
                    className="demo-input w-full"
                    placeholder={t.namePlaceholder}
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                  />
                </label>

                <label>
                  {t.pinFieldLabel} *
                  <div className="hours-pin-edit-row">
                    <input
                      required
                      inputMode="numeric"
                      pattern="[0-9]{4}"
                      maxLength={4}
                      className="demo-input w-full hours-pin-input"
                      placeholder="4829"
                      value={newPin}
                      onChange={e =>
                        setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))
                      }
                    />
                    <button
                      type="button"
                      className="demo-button demo-button-secondary"
                      onClick={() => setNewPin(randomFourDigitPin())}
                      title={t.randomPin}
                    >
                      <Shuffle size={14} />
                    </button>
                  </div>
                </label>

                <label>
                  {t.positionLabel}
                  <input
                    className="demo-input w-full"
                    placeholder={t.positionPlaceholder}
                    value={newPosition}
                    onChange={e => setNewPosition(e.target.value)}
                  />
                </label>

                <label>
                  {t.deptLabel}
                  <input
                    className="demo-input w-full"
                    placeholder={t.deptPlaceholder}
                    value={newCategory}
                    onChange={e => setNewCategory(e.target.value)}
                  />
                </label>

                <label>
                  {t.rateLabel}
                  <input
                    type="number"
                    min="0"
                    max="1000000"
                    step="0.01"
                    className="demo-input w-full"
                    placeholder="0.00"
                    value={newRate}
                    onChange={e => setNewRate(e.target.value)}
                  />
                </label>

                <div className="hours-photo-field">
                  <span>{t.photoLabel}</span>
                  <div className="hours-photo-row">
                    {newImageUrl && (
                      <Image
                        unoptimized
                        src={newImageUrl}
                        alt=""
                        width={48}
                        height={48}
                        className="hours-avatar-img"
                      />
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={uploadingPhoto}
                      onChange={e => {
                        const file = e.target.files?.[0];
                        if (file) void handlePhotoUpload(file);
                      }}
                    />
                    {newImageUrl && (
                      <button
                        type="button"
                        className="demo-button demo-button-secondary"
                        onClick={() => {
                          setNewImagePath(null);
                          setNewImageUrl(null);
                        }}
                      >
                        {t.removePhoto}
                      </button>
                    )}
                  </div>
                  {uploadingPhoto && <small>{t.uploadingPhoto}</small>}
                </div>
              </div>

              {error && (
                <p role="alert" className="demo-error mt-3">
                  {error}
                </p>
              )}

              <div className="hours-modal-footer">
                <button
                  type="button"
                  className="demo-button demo-button-secondary"
                  onClick={() => setAddOpen(false)}
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="demo-button"
                  disabled={busyKey === 'quick-add' || uploadingPhoto}
                >
                  <Plus size={15} />
                  <span>{busyKey === 'quick-add' ? t.saving : t.createEmployee}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
