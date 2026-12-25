'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Check, Copy, Download, Lock, Printer, RotateCcw, Sparkles, Unlock, X } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';
import { localeFromPath, stripLocale } from '@/i18n/routing';

export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const esc = (v: string | number) => {
    const s = String(v ?? '');
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [headers.map(esc).join(','), ...rows.map(r => r.map(esc).join(','))].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function fmtCurrency(n: number, decimals = 2): string {
  if (!Number.isFinite(n)) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n);
}

export function fmtPercent(n: number, decimals = 1): string {
  if (!Number.isFinite(n)) return '0.0%';
  return `${n.toFixed(decimals)}%`;
}

interface ToolShellProps {
  title: string;
  badge?: string;
  onReset?: () => void;
  onExportCsv?: () => void;
  copyText?: () => string;
  printable?: boolean;
  children: React.ReactNode;
}

export function ToolShell({
  title,
  badge,
  onReset,
  onExportCsv,
  copyText,
  printable = true,
  children,
}: ToolShellProps) {
  const pathname = usePathname() || '/tools';
  const hasSupabase = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
  const [copied, setCopied] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authChecked, setAuthChecked] = useState(!hasSupabase);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    if (!hasSupabase) return;

    const supabase = createClient();
    let active = true;

    async function checkUser() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (active) {
          setIsLoggedIn(Boolean(user));
          setAuthChecked(true);
        }
      } catch {
        if (active) {
          setIsLoggedIn(false);
          setAuthChecked(true);
        }
      }
    }

    void checkUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      const authed = Boolean(session?.user);
      setIsLoggedIn(authed);
      setAuthChecked(true);
      if (authed) setShowAuthModal(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [hasSupabase]);

  useEffect(() => {
    if (!showAuthModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowAuthModal(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showAuthModal]);

  const cleanNextPath = stripLocale(pathname);
  const currentLocale = localeFromPath(pathname);
  const loginHref = `/login?next=${encodeURIComponent(cleanNextPath)}`;

  function requireLogin(): boolean {
    if (isLoggedIn) return true;
    setShowAuthModal(true);
    return false;
  }

  function handleInteractiveGate(e: React.SyntheticEvent) {
    if (isLoggedIn) return;
    e.preventDefault();
    e.stopPropagation();
    const target = e.target as HTMLElement | null;
    if (target && typeof target.blur === 'function') {
      target.blur();
    }
    setShowAuthModal(true);
  }

  async function handleGoogleSignIn() {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      setLoginError('Sign-in is not configured in this environment.');
      return;
    }
    setSigningIn(true);
    setLoginError('');
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback?locale=${currentLocale}&next=${encodeURIComponent(cleanNextPath)}`,
        },
      });
      if (error) {
        setLoginError('Could not start Google sign-in. Please try again.');
        setSigningIn(false);
      }
    } catch {
      setLoginError('Could not start Google sign-in. Please try again.');
      setSigningIn(false);
    }
  }

  async function handleCopy() {
    if (!requireLogin() || !copyText) return;
    try {
      await navigator.clipboard.writeText(copyText());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored silently
    }
  }

  const displayBadge =
    badge ??
    (isLoggedIn ? 'Unlocked · 100% Free' : '100% Free · Sign In to Use');

  return (
    <>
      <section
        aria-label={title}
        className="rounded-2xl border border-[#e4ddd1] bg-[#fffdf9] shadow-[0_12px_36px_rgba(63,39,22,0.06)] overflow-hidden print:shadow-none print:border-none"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e4ddd1] bg-[#f7f2e8] px-5 py-4 print:hidden">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#19613e]/10 px-3 py-1 text-xs font-bold text-[#19613e]">
              {isLoggedIn ? (
                <Unlock className="h-3.5 w-3.5" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              {displayBadge}
            </span>
            <span className="text-sm font-bold text-[#3f2716]">{title}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {authChecked && !isLoggedIn ? (
              <button
                type="button"
                onClick={() => setShowAuthModal(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#19613e] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#10472c]"
              >
                <Lock className="h-3.5 w-3.5" />
                Sign In Free to Use
              </button>
            ) : null}
            {copyText ? (
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#d7cfc0] bg-white px-3 py-1.5 text-xs font-semibold text-[#3f2716] transition hover:border-[#19613e] hover:text-[#19613e]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#19613e]" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            ) : null}
            {onExportCsv ? (
              <button
                type="button"
                onClick={() => {
                  if (requireLogin()) onExportCsv();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#d7cfc0] bg-white px-3 py-1.5 text-xs font-semibold text-[#3f2716] transition hover:border-[#19613e] hover:text-[#19613e]"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </button>
            ) : null}
            {printable ? (
              <button
                type="button"
                onClick={() => {
                  if (requireLogin()) window.print();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#d7cfc0] bg-white px-3 py-1.5 text-xs font-semibold text-[#3f2716] transition hover:border-[#19613e] hover:text-[#19613e]"
              >
                <Printer className="h-3.5 w-3.5" />
                Print / PDF
              </button>
            ) : null}
            {onReset ? (
              <button
                type="button"
                onClick={() => {
                  if (requireLogin()) onReset();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#d7cfc0] bg-white px-3 py-1.5 text-xs font-semibold text-[#756b60] transition hover:border-[#3f2716] hover:text-[#3f2716]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            ) : null}
          </div>
        </div>

        {/* Interactive tool body: visible for SEO & preview; clicking/editing prompts free login */}
        <div
          className={`relative p-5 sm:p-6 ${!isLoggedIn ? 'cursor-pointer' : ''}`}
          onClickCapture={handleInteractiveGate}
          onMouseDownCapture={handleInteractiveGate}
          onFocusCapture={handleInteractiveGate}
          onKeyDownCapture={e => {
            if (!isLoggedIn && (e.key === 'Enter' || e.key === ' ')) {
              handleInteractiveGate(e);
            }
          }}
        >
          {children}
        </div>
      </section>

      {/* Free Sign-In Modal */}
      {showAuthModal ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tool-login-modal-title"
          className="fixed inset-0 z-[200] flex items-center justify-center bg-[#3f2716]/55 p-4 backdrop-blur-sm print:hidden"
          onClick={() => setShowAuthModal(false)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl border border-[#e4ddd1] bg-[#fffdf9] p-6 sm:p-8 shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowAuthModal(false)}
              aria-label="Close sign-in dialog"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-[#756b60] transition hover:bg-[#f1ece2] hover:text-[#3f2716]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-[#19613e]/10 px-3 py-1 text-xs font-extrabold text-[#19613e]">
              <Sparkles className="h-3.5 w-3.5" />
              100% Free Forever · No Card Needed
            </div>

            <h2
              id="tool-login-modal-title"
              className="text-2xl font-extrabold tracking-tight text-[#3f2716]"
            >
              Sign in to use this tool for free
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-[#5c3a21]">
              Create a free Restaurant Dom account in seconds to unlock all 32 interactive restaurant calculators, checklists, and CSV/PDF templates—completely free, with no subscription required.
            </p>

            {loginError ? (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                {loginError}
              </div>
            ) : null}

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={signingIn}
              className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl bg-[#19613e] px-5 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#10472c] disabled:opacity-60"
            >
              <svg className="h-5 w-5 rounded-full bg-white p-0.5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              {signingIn ? 'Redirecting to Google...' : 'Continue with Google (Free)'}
            </button>

            <div className="mt-3 text-center">
              <Link
                href={loginHref}
                className="text-xs font-bold text-[#19613e] hover:underline"
              >
                Or open full Sign-In page →
              </Link>
            </div>

            <p className="mt-4 border-t border-[#efe8dc] pt-3 text-center text-[11px] text-[#756b60]">
              You’ll return straight back to <strong>{title}</strong> right after signing in.
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}

export function KpiTile({
  label,
  value,
  sub,
  tone = 'neutral',
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: 'neutral' | 'good' | 'warn' | 'bad';
}) {
  const toneCls =
    tone === 'good'
      ? 'border-[#19613e]/30 bg-[#19613e]/5 text-[#124a30]'
      : tone === 'warn'
        ? 'border-amber-500/30 bg-amber-50 text-amber-900'
        : tone === 'bad'
          ? 'border-red-500/30 bg-red-50 text-red-900'
          : 'border-[#e4ddd1] bg-[#faf7f2] text-[#3f2716]';
  return (
    <div className={`rounded-xl border p-4 ${toneCls}`}>
      <div className="text-[11px] font-bold uppercase tracking-wider opacity-75">{label}</div>
      <div className="mt-1 text-2xl font-extrabold tracking-tight">{value}</div>
      {sub ? <div className="mt-1 text-xs opacity-80">{sub}</div> : null}
    </div>
  );
}

export function NumberField({
  label,
  value,
  onChange,
  min = 0,
  max,
  step = 1,
  prefix,
  suffix,
  helper,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  step?: number;
  prefix?: string;
  suffix?: string;
  helper?: string;
}) {
  return (
    <label className="block">
      <span className="block text-xs font-bold text-[#3f2716] mb-1.5">{label}</span>
      <div className="flex items-center rounded-lg border border-[#d7cfc0] bg-white focus-within:border-[#19613e] focus-within:ring-2 focus-within:ring-[#19613e]/15">
        {prefix ? <span className="pl-3 text-sm font-semibold text-[#756b60]">{prefix}</span> : null}
        <input
          type="number"
          value={Number.isFinite(value) ? value : 0}
          min={min}
          max={max}
          step={step}
          onChange={e => onChange(parseFloat(e.target.value) || 0)}
          className="w-full bg-transparent px-3 py-2 text-sm font-semibold text-[#3f2716] outline-none"
        />
        {suffix ? <span className="pr-3 text-xs font-semibold text-[#756b60]">{suffix}</span> : null}
      </div>
      {helper ? <span className="mt-1 block text-[11px] text-[#756b60]">{helper}</span> : null}
    </label>
  );
}
