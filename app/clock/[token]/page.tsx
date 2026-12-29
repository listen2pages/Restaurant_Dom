import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import { notFound } from 'next/navigation';
import type { Locale } from '@/i18n/routing';
import { loadKioskPayload } from '@/utils/staff/clock-server';
import PinKioskClient from '@/components/staff/PinKioskClient';

export const dynamic = 'force-dynamic';

async function detectLocale(): Promise<Locale> {
  const cookieLocale = (await cookies()).get('restaurantdom-locale')?.value;
  if (cookieLocale === 'pl' || cookieLocale === 'ru' || cookieLocale === 'en') {
    return cookieLocale;
  }
  const acceptLang = ((await headers()).get('accept-language') || '').toLowerCase();
  if (acceptLang.includes('pl')) return 'pl';
  if (acceptLang.includes('ru')) return 'ru';
  return 'en';
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ token: string }>;
}): Promise<Metadata> {
  const { token } = await params;
  const locale = await detectLocale();
  const payload = await loadKioskPayload(token).catch(() => null);
  const titleSuffix = {
    en: '4-Digit PIN Time Clock',
    pl: 'Rejestrator godzin PIN',
    ru: 'Учёт часов по PIN-коду',
  }[locale];

  if (!payload) {
    return {
      title: titleSuffix,
      robots: { index: false, follow: false },
    };
  }
  return {
    title: `${payload.restaurantName} · ${titleSuffix}`,
    description: titleSuffix,
    robots: { index: false, follow: false },
  };
}

export default async function StaffPinKioskPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const payload = await loadKioskPayload(token);
  if (!payload) notFound();

  const initialLocale = await detectLocale();

  return (
    <PinKioskClient
      initialPayload={payload}
      token={token}
      initialLocale={initialLocale}
    />
  );
}
