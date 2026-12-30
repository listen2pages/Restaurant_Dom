'use client';

import {
  Suspense,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import Image from 'next/image';
import Link, { useLocale, usePathname } from '@/i18n/navigation';
import { localizedPath } from '@/i18n/routing';
import { createClient } from '@/utils/supabase/client';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  ChefHat,
  CreditCard,
  Headphones,
  LayoutDashboard,
  LogIn,
  LogOut,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Radio,
  Search,
  Users,
  X,
} from 'lucide-react';
import CurrencySelector from './CurrencySelector';
import LanguageSelector from './LanguageSelector';
import RegionalSettings from './RegionalSettings';
import WorkspaceMonthSelector from './WorkspaceMonthSelector';
import { ContactSupportModal } from '@/components/contact/ContactSupport';
import { WorkspacePeriodProvider, useWorkspacePeriod } from '@/i18n/WorkspacePeriod';
import '@/app/en/demo/demo.css';
import '@/app/workspace.css';

const words = {
  en: {
    workspace: 'Your workspace',
    overview: 'Overview',
    panel: 'POS analytics',
    kitchen: 'Kitchen & recipes',
    inventory: 'Inventory',
    staff: 'Team & schedule',
    live: 'Live',
    liveHint: 'Opens in new tab',
    search: 'Jump to a module…',
    quick: 'Quick switcher',
    empty: 'No matching modules.',
    hint: 'Type to filter · Tab to select · Enter to open',
    close: 'Close',
    skip: 'Skip to content',
    private: 'Private workspace',
    note: 'A little clarity. A better day.',
    open: 'Open',
    billing: 'Subscription & billing',
    contactSupport: 'Contact support',
    signOut: 'Sign out',
    loading: 'Loading workspace…',
    demoSubtitle: 'Interactive demo',
    demoNav: 'Demo modules',
    demoStatus: 'Interactive demo',
    demoNote: 'Real restaurant sample data. Try every module before you subscribe.',
    choosePlan: 'Choose a plan',
    signIn: 'Sign in / Sign up',
    backHome: 'Back to website',
  },
  pl: {
    workspace: 'Twoja przestrzeń',
    overview: 'Przegląd',
    panel: 'Analityka POS',
    kitchen: 'Kuchnia i receptury',
    inventory: 'Magazyn',
    staff: 'Zespół i grafik',
    live: 'Live',
    liveHint: 'Otwiera się w nowej karcie',
    search: 'Przejdź do modułu…',
    quick: 'Szybkie przejście',
    empty: 'Brak pasujących modułów.',
    hint: 'Wpisz, aby filtrować · Tab, aby wybrać · Enter, aby otworzyć',
    close: 'Zamknij',
    skip: 'Przejdź do treści',
    private: 'Prywatna przestrzeń',
    note: 'Więcej przejrzystości. Lepszy dzień.',
    open: 'Otwórz',
    billing: 'Subskrypcja i płatności',
    contactSupport: 'Kontakt ze wsparciem',
    signOut: 'Wyloguj się',
    loading: 'Ładowanie przestrzeni roboczej…',
    demoSubtitle: 'Interaktywne demo',
    demoNav: 'Moduły demo',
    demoStatus: 'Interaktywne demo',
    demoNote: 'Przykładowe dane restauracji. Poznaj każdy moduł przed subskrypcją.',
    choosePlan: 'Wybierz plan',
    signIn: 'Zaloguj się / Załóż konto',
    backHome: 'Strona główna',
  },
  ru: {
    workspace: 'Ваше рабочее пространство',
    overview: 'Обзор',
    panel: 'Аналитика POS',
    kitchen: 'Кухня и рецептуры',
    inventory: 'Склад',
    staff: 'Команда и график',
    live: 'Live',
    liveHint: 'Откроется в новой вкладке',
    search: 'Перейти к модулю…',
    quick: 'Быстрый переход',
    empty: 'Подходящих модулей нет.',
    hint: 'Введите запрос · Tab — выбор · Enter — переход',
    close: 'Закрыть',
    skip: 'Перейти к содержимому',
    private: 'Личное пространство',
    note: 'Больше ясности. Лучше каждый день.',
    open: 'Открыть',
    billing: 'Подписка и оплата',
    contactSupport: 'Связаться с поддержкой',
    signOut: 'Выйти',
    loading: 'Загрузка рабочего пространства…',
    demoSubtitle: 'Интерактивное демо',
    demoNav: 'Модули демо',
    demoStatus: 'Интерактивное демо',
    demoNote: 'Примеры данных ресторана. Изучите каждый модуль перед подпиской.',
    choosePlan: 'Выбрать тариф',
    signIn: 'Войти / Регистрация',
    backHome: 'На главную',
  },
};

const subscribePlatform = () => () => {};
const readShortcut = () => (/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl');
const serverShortcut = () => 'Ctrl';
const sidebarKey = 'restaurantdom-sidebar-hidden';

const subscribeSidebar = (listener: () => void) => {
  window.addEventListener('storage', listener);
  window.addEventListener('workspace-sidebar-change', listener);
  return () => {
    window.removeEventListener('storage', listener);
    window.removeEventListener('workspace-sidebar-change', listener);
  };
};

const readSidebar = () => {
  try {
    return localStorage.getItem(sidebarKey) === 'true';
  } catch {
    return false;
  }
};

const sidebarLabels = {
  en: { hide: 'Hide sidebar', show: 'Show sidebar' },
  pl: { hide: 'Ukryj panel boczny', show: 'Pokaż panel boczny' },
  ru: { hide: 'Скрыть боковую панель', show: 'Показать боковую панель' },
};

type ShellProps = {
  children: ReactNode;
  mode?: 'workspace' | 'demo';
  topbarExtra?: ReactNode;
};

export default function WorkspaceShell({ children, mode = 'workspace', topbarExtra }: ShellProps) {
  const isDemo = mode === 'demo';
  return (
    <Suspense fallback={null}>
      <WorkspacePeriodProvider
        defaultMonth={isDemo ? '2026-10' : undefined}
        storageKey={isDemo ? 'restaurantdom-demo-month' : undefined}
      >
        <WorkspaceFrame mode={mode} topbarExtra={topbarExtra}>
          {children}
        </WorkspaceFrame>
      </WorkspacePeriodProvider>
    </Suspense>
  );
}

function WorkspaceFrame({ children, mode = 'workspace', topbarExtra }: ShellProps) {
  const isDemo = mode === 'demo';
  const base = isDemo ? '/demo' : '/home';
  const { ready } = useWorkspacePeriod();
  const locale = useLocale();
  const pathname = usePathname();
  const w = words[locale];
  const [query, setQuery] = useState('');
  const [supportOpen, setSupportOpen] = useState(false);
  const storedHidden = useSyncExternalStore(subscribeSidebar, readSidebar, () => false);
  const [sidebarOverride, setSidebarOverride] = useState<boolean | null>(null);
  const sidebarHidden = sidebarOverride ?? storedHidden;

  function toggleSidebar() {
    const next = !sidebarHidden;
    setSidebarOverride(next);
    try {
      localStorage.setItem(sidebarKey, String(next));
      window.dispatchEvent(new Event('workspace-sidebar-change'));
    } catch {
      /* Keep the control usable when storage is unavailable. */
    }
  }

  async function handleSignOut() {
    try {
      if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        const supabase = createClient();
        await supabase.auth.signOut();
      }
    } finally {
      window.location.href = localizedPath('/', locale);
    }
  }

  const shortcut = useSyncExternalStore(subscribePlatform, readShortcut, serverShortcut);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  const liveHref = localizedPath(isDemo ? '/demo-live' : '/live', locale);

  const links = [
    { href: base, label: w.overview, icon: LayoutDashboard, newTab: false },
    { href: `${base}/panel`, label: w.panel, icon: BarChart3, newTab: false },
    { href: `${base}/kitchen`, label: w.kitchen, icon: ChefHat, newTab: false },
    { href: `${base}/inventory`, label: w.inventory, icon: Package, newTab: false },
    { href: `${base}/staff`, label: w.staff, icon: Users, newTab: false },
    { href: liveHref, label: w.live, icon: Radio, newTab: true },
  ];

  const active =
    links.slice(1, 5).find(l => l.href === pathname || pathname.startsWith(l.href + '/')) || links[0];
  const filtered = links.filter(l =>
    l.label.toLocaleLowerCase(locale).includes(query.toLocaleLowerCase(locale)),
  );

  function open() {
    setQuery('');
    if (!dialog.current?.open) dialog.current?.showModal();
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (dialog.current?.open) {
          dialog.current.close();
        } else {
          setQuery('');
          dialog.current?.showModal();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    dialog.current?.close();
  }, [pathname]);

  return (
    <div className={'workspace-app' + (sidebarHidden ? ' workspace-sidebar-hidden' : '')}>
      <a className="workspace-skip" href="#workspace-content">
        {w.skip}
      </a>
      <aside id="workspace-sidebar" className="workspace-sidebar">
        <Link href={base} className="workspace-brand" aria-label="Restaurant Dom">
          <Image src="/logo.png" alt="" width={36} height={36} className="workspace-brand-logo" priority />
          <span>
            Restaurant Dom<small>{isDemo ? w.demoSubtitle : w.workspace}</small>
          </span>
        </Link>
        <WorkspaceMonthSelector />
        <div className="workspace-nav-label">{isDemo ? w.demoNav : w.workspace}</div>
        <nav className="workspace-nav" aria-label={isDemo ? w.demoNav : w.workspace}>
          {links.map(({ href, label, icon: Icon, newTab }) =>
            newTab ? (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="workspace-live-nav-link"
                title={w.liveHint}
              >
                <Icon size={18} strokeWidth={1.9} />
                <span>{label}</span>
                <span className="workspace-live-pill-meta">
                  <span className="workspace-live-dot" />
                  <ArrowUpRight size={13} />
                </span>
              </a>
            ) : (
              <Link
                key={href}
                href={href}
                aria-current={active.href === href ? 'page' : undefined}
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{label}</span>
                {active.href === href && <span className="workspace-active-dot" />}
              </Link>
            ),
          )}
        </nav>
        <div className="workspace-sidebar-footer">
          <span className="workspace-status-dot" />
          {isDemo ? w.demoStatus : w.private}
          <p>{isDemo ? w.demoNote : w.note}</p>
          {isDemo ? (
            <div className="workspace-account-links">
              <Link href="/pricing" className="demo-button workspace-demo-cta-sidebar">
                <span>{w.choosePlan}</span>
                <ArrowRight size={14} />
              </Link>
              <Link href="/login" className="workspace-account-link">
                <LogIn size={14} />
                <span>{w.signIn}</span>
              </Link>
              <button
                type="button"
                onClick={() => setSupportOpen(true)}
                className="workspace-account-link"
              >
                <Headphones size={14} />
                <span>{w.contactSupport}</span>
              </button>
              <Link href="/" className="workspace-account-link">
                <ArrowLeft size={14} />
                <span>{w.backHome}</span>
              </Link>
            </div>
          ) : (
            <div className="workspace-account-links">
              <button
                type="button"
                onClick={() => setSupportOpen(true)}
                className="workspace-account-link"
              >
                <Headphones size={14} />
                <span>{w.contactSupport}</span>
              </button>
              <a href="/api/stripe/portal" className="workspace-account-link">
                <CreditCard size={14} />
                <span>{w.billing}</span>
              </a>
              <button
                type="button"
                onClick={handleSignOut}
                className="workspace-account-link workspace-signout-btn"
              >
                <LogOut size={14} />
                <span>{w.signOut}</span>
              </button>
            </div>
          )}
        </div>
      </aside>
      <div className="workspace-body">
        <header className="workspace-topbar">
          <div className="workspace-topbar-leading">
            <button
              type="button"
              className="workspace-sidebar-toggle"
              onClick={toggleSidebar}
              aria-controls="workspace-sidebar"
              aria-expanded={!sidebarHidden}
              aria-label={sidebarHidden ? sidebarLabels[locale].show : sidebarLabels[locale].hide}
              title={sidebarHidden ? sidebarLabels[locale].show : sidebarLabels[locale].hide}
            >
              {sidebarHidden ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            </button>
            <div className="workspace-breadcrumb">
              <span>Restaurant Dom</span>
              <span aria-hidden="true">/</span>
              <strong>{active.label}</strong>
            </div>
          </div>
          <div className="workspace-topbar-actions">
            <a
              href={liveHref}
              target="_blank"
              rel="noopener noreferrer"
              className="workspace-topbar-live-btn"
              title={w.liveHint}
            >
              <span className="workspace-live-dot" />
              <span>{w.live}</span>
              <ArrowUpRight size={13} />
            </a>
            <button
              ref={trigger}
              className="workspace-search-trigger"
              type="button"
              onClick={open}
              aria-label={w.quick}
              aria-haspopup="dialog"
            >
              <Search size={16} />
              <span>{w.search}</span>
              <kbd>{shortcut} K</kbd>
            </button>
            <CurrencySelector />
            <LanguageSelector />
            <RegionalSettings />
            {isDemo ? (
              topbarExtra
            ) : (
              <>
                <a
                  href="/api/stripe/portal"
                  className="workspace-topbar-icon-btn"
                  aria-label={w.billing}
                  title={w.billing}
                >
                  <CreditCard size={15} />
                </a>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="workspace-topbar-icon-btn workspace-topbar-signout"
                  aria-label={w.signOut}
                  title={w.signOut}
                >
                  <LogOut size={15} />
                </button>
              </>
            )}
          </div>
        </header>
        <div className="workspace-mobile-period">
          <WorkspaceMonthSelector mobile />
        </div>
        <div id="workspace-content" className="workspace-content" tabIndex={-1}>
          {ready ? (
            children
          ) : (
            <div className="workspace-loading-shell" role="status" aria-live="polite">
              <span>{w.loading}</span>
            </div>
          )}
        </div>
      </div>
      <dialog
        ref={dialog}
        className="workspace-command"
        aria-labelledby="workspace-command-title"
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        onClose={() => trigger.current?.focus()}
      >
        <div className="workspace-command-head">
          <Search size={20} />
          <label className="sr-only" id="workspace-command-title" htmlFor="workspace-command-search">
            {w.quick}
          </label>
          <input
            id="workspace-command-search"
            autoFocus
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder={w.search}
            onKeyDown={event => {
              if (event.key === 'ArrowDown') {
                event.preventDefault();
                dialog.current?.querySelector<HTMLAnchorElement>('nav a')?.focus();
              }
            }}
          />
          <button type="button" aria-label={w.close} onClick={() => dialog.current?.close()}>
            <X size={18} />
          </button>
        </div>
        <nav aria-label={w.quick}>
          {filtered.map(({ href, label, icon: Icon, newTab }) =>
            newTab ? (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => dialog.current?.close()}
              >
                <Icon size={20} />
                <span>{label}</span>
                <ArrowUpRight size={16} />
              </a>
            ) : (
              <Link key={href} href={href} onClick={() => dialog.current?.close()}>
                <Icon size={20} />
                <span>{label}</span>
                <ArrowUpRight size={16} />
              </Link>
            ),
          )}
          {!filtered.length && <p>{w.empty}</p>}
        </nav>
        <footer>{w.hint}</footer>
      </dialog>
      <ContactSupportModal
        open={supportOpen}
        onClose={() => setSupportOpen(false)}
        source={isDemo ? 'demo_workspace_support' : 'workspace_support'}
        defaultTopic="support"
      />
    </div>
  );
}
