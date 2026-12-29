import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import type { Locale } from '@/i18n/routing';
import { loadDemoStaff } from '@/utils/demo/server';
import type { KioskMember, KioskPayload } from '@/utils/staff/clock-server';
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

export async function generateMetadata(): Promise<Metadata> {
  const locale = await detectLocale();
  const title = {
    en: 'Restaurant Dom Demo · 4-Digit PIN Time Clock',
    pl: 'Restaurant Dom Demo · Rejestrator godzin PIN',
    ru: 'Restaurant Dom Demo · Учёт часов по PIN-коду',
  }[locale];

  return {
    title,
    description: title,
    robots: { index: false, follow: false },
  };
}

const FALLBACK_DEMO_STAFF = [
  { id: 'demo-1', name: 'Alex Morgan', position: 'Server', category: 'Floor', image_url: null },
  { id: 'demo-2', name: 'Jordan Blake', position: 'Line Cook', category: 'Kitchen', image_url: null },
  { id: 'demo-3', name: 'Sofia Rossi', position: 'Bartender', category: 'Bar', image_url: null },
  { id: 'demo-4', name: 'Liam Carter', position: 'Sous Chef', category: 'Kitchen', image_url: null },
  { id: 'demo-5', name: 'Maya Patel', position: 'Host', category: 'Floor', image_url: null },
  { id: 'demo-6', name: 'Lucas Weber', position: 'Runner', category: 'Floor', image_url: null },
];

export default async function DemoStaffPinKioskPage() {
  const [locale, demoData] = await Promise.all([
    detectLocale(),
    loadDemoStaff().catch(() => ({ members: [] })),
  ]);

  const rawMembers = demoData.members.length > 0 ? demoData.members : FALLBACK_DEMO_STAFF;
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);

  const demoPins: Record<string, string> = {};
  const members: KioskMember[] = rawMembers.map((m, idx) => {
    const pin = String(1420 + idx * 137).slice(0, 4);
    demoPins[m.id] = pin;

    const activeEntry =
      idx === 0
        ? {
            id: 'demo-active-0',
            clock_in_at: new Date(now.getTime() - 135 * 60_000).toISOString(),
            work_date: todayStr,
          }
        : idx === 1
          ? {
              id: 'demo-active-1',
              clock_in_at: new Date(now.getTime() - 68 * 60_000).toISOString(),
              work_date: todayStr,
            }
          : null;

    return {
      id: m.id,
      name: m.name,
      position: m.position || '',
      category: m.category || '',
      image_url: m.image_url || null,
      has_pin: true,
      active_entry: activeEntry,
      today_minutes: idx === 2 ? 245 : 0,
    };
  });

  const payload: KioskPayload = {
    restaurantName: 'Restaurant Dom · Demo',
    serverTime: now.toISOString(),
    members,
  };

  return (
    <PinKioskClient
      initialPayload={payload}
      token="demo"
      initialLocale={locale}
      demoPins={demoPins}
    />
  );
}
