import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import { notFound } from 'next/navigation';
import type { Locale } from '@/i18n/routing';
import { loadPublicGuestPayload } from '@/utils/live/server';
import PublicGuestTableClient from '@/components/live/PublicGuestTableClient';

export const dynamic = 'force-dynamic';

async function detectGuestLocale(): Promise<Locale> {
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
  params: Promise<{ venue: string; table: string }>;
}): Promise<Metadata> {
  const { venue, table } = await params;
  const locale = await detectGuestLocale();
  const payload = await loadPublicGuestPayload(venue, table).catch(() => null);
  const notFoundTitle = { en: 'Table Not Found', pl: 'Nie znaleziono stolika', ru: 'Столик не найден' }[locale];
  const tableLabel = { en: 'Table', pl: 'Stolik', ru: 'Стол' }[locale];
  const fallbackDesc = {
    en: 'Order directly from your table.',
    pl: 'Zamów bezpośrednio ze swojego stolika.',
    ru: 'Заказывайте прямо со своего столика.',
  }[locale];

  if (!payload) {
    return {
      title: notFoundTitle,
      robots: { index: false, follow: false },
    };
  }
  return {
    title: `${payload.venue.name} · ${tableLabel} ${payload.table.table_number}`,
    description: payload.venue.tagline || fallbackDesc,
    robots: { index: false, follow: false },
  };
}

export default async function PublicTablePage({
  params,
}: {
  params: Promise<{ venue: string; table: string }>;
}) {
  const { venue, table } = await params;
  const payload = await loadPublicGuestPayload(venue, table);
  if (!payload) notFound();

  const initialLocale = await detectGuestLocale();

  return (
    <PublicGuestTableClient
      initialPayload={payload}
      venueSlug={venue}
      tableToken={table}
      initialLocale={initialLocale}
    />
  );
}
