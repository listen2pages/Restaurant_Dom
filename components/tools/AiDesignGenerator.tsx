'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowRight,
  Download,
  Loader2,
  Lock,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import { createClient } from '@/utils/supabase/client';
import { localeFromPath, stripLocale } from '@/i18n/routing';
import type { AiDesignStudioConfig } from '@/utils/seo/types';

type AspectRatio = '16:9' | '4:3' | '1:1';

interface QuotaState {
  checked: boolean;
  authenticated: boolean;
  subscribed: boolean;
  used: number;
  limit: number;
  remaining: number;
}

const DEFAULT_QUOTA: QuotaState = {
  checked: false,
  authenticated: false,
  subscribed: false,
  used: 0,
  limit: 1,
  remaining: 1,
};

export default function AiDesignGenerator({
  slug,
  pageTitle,
  config,
}: {
  slug: string;
  pageTitle: string;
  config: AiDesignStudioConfig;
}) {
  const pathname = usePathname() || `/tools/${slug}`;
  const cleanNextPath = stripLocale(pathname);
  const currentLocale = localeFromPath(pathname);
  const loginReturnPath = `${cleanNextPath}#ai-design-studio`;
  const loginHref = `/login?next=${encodeURIComponent(loginReturnPath)}`;
  const storageKey = `rd-design-prompt:${slug}`;
  const hasSupabase = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );

  const [prompt, setPrompt] = useState(config.examplePrompt);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(config.defaultAspectRatio ?? '16:9');
  const [quota, setQuota] = useState<QuotaState>(DEFAULT_QUOTA);
  const [generating, setGenerating] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showUpgradeBanner, setShowUpgradeBanner] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const refreshQuota = useCallback(async () => {
    try {
      const res = await fetch('/api/tools/generate-design', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as Partial<QuotaState>;
      setQuota({
        checked: true,
        authenticated: Boolean(data.authenticated),
        subscribed: Boolean(data.subscribed),
        used: Number(data.used ?? 0),
        limit: Number(data.limit ?? 1),
        remaining: Number(data.remaining ?? 0),
      });
      if (
        data.authenticated &&
        !data.subscribed &&
        (Number(data.used ?? 0) >= Number(data.limit ?? 1) || Number(data.remaining ?? 0) <= 0)
      ) {
        setShowUpgradeBanner(true);
      }
    } catch {
      setQuota(prev => ({ ...prev, checked: true }));
    }
  }, []);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(storageKey);
      if (saved && saved.trim().length > 0) {
        setPrompt(saved);
      }
    } catch {
      // sessionStorage may be blocked
    }
    void refreshQuota();
  }, [storageKey, refreshQuota]);

  useEffect(() => {
    if (!hasSupabase) return;
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void refreshQuota();
    });
    return () => subscription.unsubscribe();
  }, [hasSupabase, refreshQuota]);

  useEffect(() => {
    if (!showAuthModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowAuthModal(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showAuthModal]);

  function persistPrompt(value: string) {
    try {
      window.sessionStorage.setItem(storageKey, value);
    } catch {
      // Ignore storage errors
    }
  }

  async function handleGoogleSignIn() {
    if (!hasSupabase) {
      setLoginError('Sign-in is not configured in this environment.');
      return;
    }
    persistPrompt(prompt);
    setSigningIn(true);
    setLoginError('');
    try {
      const supabase = createClient();
      const { error: authErr } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback?locale=${currentLocale}&next=${encodeURIComponent(loginReturnPath)}`,
        },
      });
      if (authErr) {
        setLoginError('Could not start Google sign-in. Please try again.');
        setSigningIn(false);
      }
    } catch {
      setLoginError('Could not start Google sign-in. Please try again.');
      setSigningIn(false);
    }
  }

  async function handleGenerate() {
    setError('');
    const trimmed = prompt.trim();
    if (trimmed.length < 10) {
      setError('Please enter a slightly longer design description (at least 10 characters).');
      return;
    }

    persistPrompt(trimmed);

    if (!quota.authenticated) {
      setShowAuthModal(true);
      return;
    }

    if (!quota.subscribed && (quota.used >= quota.limit || quota.remaining <= 0)) {
      setShowUpgradeBanner(true);
      requestAnimationFrame(() => {
        const panel = document.getElementById(`ai-upgrade-cta-${slug}`);
        panel?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        panel?.focus();
      });
      return;
    }

    setGenerating(true);
    try {
      const res = await fetch('/api/tools/generate-design', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: trimmed, aspectRatio, slug }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        code?: string;
        error?: string;
        imageDataUrl?: string;
        subscribed?: boolean;
        used?: number;
        limit?: number;
        remaining?: number;
      };

      if (res.status === 401 || data.code === 'AUTH_REQUIRED') {
        setQuota(prev => ({ ...prev, authenticated: false }));
        setShowAuthModal(true);
        return;
      }

      if (res.status === 403 && data.code === 'LIMIT_REACHED') {
        setQuota({
          checked: true,
          authenticated: true,
          subscribed: false,
          used: Number(data.used ?? 1),
          limit: Number(data.limit ?? 1),
          remaining: 0,
        });
        setShowUpgradeBanner(true);
        return;
      }

      if (!res.ok || !data.imageDataUrl) {
        setError(data.error || 'Could not generate your design image. Please try again.');
        return;
      }

      setImageUrl(data.imageDataUrl);
      const nextRemaining = Number(data.remaining ?? 0);
      const nextSubscribed = Boolean(data.subscribed);
      setQuota({
        checked: true,
        authenticated: true,
        subscribed: nextSubscribed,
        used: Number(data.used ?? 1),
        limit: Number(data.limit ?? 1),
        remaining: nextRemaining,
      });

      if (!nextSubscribed && nextRemaining <= 0) {
        setShowUpgradeBanner(true);
      }
    } catch {
      setError('Network error while generating your design. Please try again.');
    } finally {
      setGenerating(false);
    }
  }

  function handleDownload() {
    if (!imageUrl) return;
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `${slug}-ai-concept.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  const limitBadge = !quota.authenticated
    ? '1 Free Generation · Free Sign-In'
    : quota.subscribed
      ? `Subscriber · ${quota.remaining} left today`
      : quota.remaining > 0
        ? '1 Free Generation Remaining'
        : 'Free Generation Used';

  return (
    <>
      <section
        id="ai-design-studio"
        aria-labelledby="ai-design-studio-heading"
        className="mt-12 scroll-mt-28 rounded-2xl border border-[#19613e]/25 bg-[#fffdf9] shadow-[0_12px_36px_rgba(25,97,62,0.08)] overflow-hidden print:hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e4ddd1] bg-[#f4efe5] px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#19613e] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
              <Wand2 className="h-3.5 w-3.5" />
              Have a design idea?
            </span>
            <span className="text-xs font-bold text-[#5c3a21]">
              AI Layout &amp; Interior Concept Generator
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#19613e]/25 bg-[#19613e]/10 px-3 py-1 text-[11px] font-bold text-[#19613e]">
            <Sparkles className="h-3 w-3" />
            {limitBadge}
          </span>
        </div>

        <div className="p-5 sm:p-6">
          <h2
            id="ai-design-studio-heading"
            className="text-2xl font-extrabold tracking-tight text-[#3f2716]"
          >
            {config.headline ?? 'Generate a Different Design with AI'}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5c3a21]">
            {config.subtitle ??
              'Edit the example prompt below to visualize your own layout, materials, lighting, or seating concept. Create a free account to run 1 free AI image generation.'}
          </p>

          {/* Prompt Input */}
          <div className="mt-5">
            <label
              htmlFor={`ai-prompt-${slug}`}
              className="block text-xs font-extrabold uppercase tracking-wider text-[#3f2716] mb-2"
            >
              Design Prompt
            </label>
            <textarea
              id={`ai-prompt-${slug}`}
              rows={3}
              maxLength={1200}
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              placeholder="Describe the restaurant kitchen layout or interior style you want to see..."
              className="w-full rounded-xl border border-[#d7cfc0] bg-white px-4 py-3 text-sm leading-relaxed text-[#3f2716] outline-none transition focus:border-[#19613e] focus:ring-2 focus:ring-[#19613e]/15"
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#756b60]">
              <span>Example prompt pre-loaded — customize dimensions, colors, materials, or vibe.</span>
              <span>{prompt.length} / 1200</span>
            </div>
          </div>

          {/* Quick Prompt Variations */}
          {config.quickPrompts && config.quickPrompts.length > 0 ? (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold text-[#756b60]">Try a variation:</span>
              {config.quickPrompts.map((idea, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPrompt(idea)}
                  className="rounded-full border border-[#d7cfc0] bg-[#faf7f2] px-3 py-1 text-[11px] font-semibold text-[#5c3a21] transition hover:border-[#19613e] hover:text-[#19613e]"
                >
                  Variation {idx + 1}
                </button>
              ))}
            </div>
          ) : null}

          {/* Controls */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#3f2716]">Format:</span>
              {(['16:9', '4:3', '1:1'] as const).map(ratio => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => setAspectRatio(ratio)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    aspectRatio === ratio
                      ? 'bg-[#3f2716] text-white'
                      : 'border border-[#d7cfc0] bg-white text-[#5c3a21] hover:border-[#19613e]'
                  }`}
                >
                  {ratio}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#19613e] px-6 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#10472c] disabled:opacity-60"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating Design…
                </>
              ) : !quota.authenticated ? (
                <>
                  <Lock className="h-4 w-4" />
                  Generate Design (Free Login)
                </>
              ) : !quota.subscribed && (quota.used >= quota.limit || quota.remaining <= 0) ? (
                <>
                  <Sparkles className="h-4 w-4" />
                  Free Generation Used — Subscribe to Continue
                </>
              ) : (
                <>
                  <Wand2 className="h-4 w-4" />
                  Generate Design
                </>
              )}
            </button>
          </div>

          {error ? (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
            >
              {error}
            </div>
          ) : null}

          {/* Loading State */}
          {generating ? (
            <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#19613e]/35 bg-[#faf7f2] px-6 py-14 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-[#19613e]" />
              <p className="mt-3 text-sm font-bold text-[#3f2716]">
                Rendering your custom concept with Gemini AI…
              </p>
              <p className="mt-1 text-xs text-[#756b60]">
                Architectural concepts usually take 10–25 seconds.
              </p>
            </div>
          ) : null}

          {/* Generated Result */}
          {imageUrl && !generating ? (
            <div className="mt-6 rounded-xl border border-[#e4ddd1] bg-[#faf7f2] p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt={`AI-generated design concept for ${pageTitle}`}
                className="w-full rounded-lg border border-[#e4ddd1] bg-white object-cover"
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#5c3a21]">
                  Custom concept generated by Gemini AI
                </span>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#19613e] bg-white px-3.5 py-2 text-xs font-bold text-[#19613e] transition hover:bg-[#19613e] hover:text-white"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PNG
                </button>
              </div>
            </div>
          ) : null}

          {/* Free Limit Reached -> Restaurant Dom Subscription CTA */}
          {(showUpgradeBanner || (quota.checked && quota.authenticated && !quota.subscribed && quota.used >= quota.limit)) &&
          !quota.subscribed ? (
            <div
              id={`ai-upgrade-cta-${slug}`}
              tabIndex={-1}
              className="mt-6 rounded-xl bg-[#124a30] p-5 sm:p-6 text-white outline-none focus:ring-2 focus:ring-[#e8c46d]"
            >
              <div className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#e8c46d]">
                1 Free Generation Used · Unlock Full Workspace
              </div>
              <h3 className="mt-1.5 text-xl font-extrabold tracking-tight">
                Subscribe to keep generating designs inside Restaurant Dom
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/85">
                You’ve used your 1 free AI design generation on this account. Subscribe to Restaurant Dom — the all-in-one small &amp; mid-size restaurant management tool combining POS analytics, recipe costing, AI inventory, demand-matched scheduling, NFC table ordering, and the AI Design Studio in one place.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href="/pricing"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#e8c46d] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#124a30] transition hover:bg-[#f0d284]"
                >
                  Subscribe to Restaurant Dom
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/demo"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-xs sm:text-sm font-bold text-white transition hover:bg-white/20"
                >
                  Explore Free Demo
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* Free Sign-In Modal */}
      {showAuthModal ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ai-design-login-title"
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
              Completely Free · No Card Needed
            </div>

            <h2
              id="ai-design-login-title"
              className="text-2xl font-extrabold tracking-tight text-[#3f2716]"
            >
              Sign in free to generate your design
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5c3a21]">
              Create a free Restaurant Dom account to generate your custom design concept with Gemini AI (1 free generation per account). Your prompt is saved and ready when you return.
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
                onClick={() => persistPrompt(prompt)}
                className="text-xs font-bold text-[#19613e] hover:underline"
              >
                Or open full Sign-In page →
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
