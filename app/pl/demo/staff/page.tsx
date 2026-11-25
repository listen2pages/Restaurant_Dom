import { languageAlternates } from '@/i18n/routing';
import type { Metadata } from 'next';
import { loadDemoStaff } from '@/utils/demo/server';
import DemoStaffClient from './DemoStaffClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Demo personelu — grafik i wynagrodzenia',
  description: 'Przeglądaj zespół, grafik pracy i kalkulator wynagrodzeń. Porównuj godziny i koszty w interaktywnej wersji demonstracyjnej.',
  alternates: { canonical: "/pl/demo/staff", languages: languageAlternates("/pl/demo/staff") },
  openGraph: { title: 'Demo personelu — grafik i wynagrodzenia', description: 'Przeglądaj zespół, grafik pracy i kalkulator wynagrodzeń. Porównuj godziny i koszty w interaktywnej wersji demonstracyjnej.', url: "/pl/demo/staff" },
};

export default async function DemoStaffPage() {
  const data = await loadDemoStaff();
  return <DemoStaffClient members={data.members} shifts={data.shifts} initialRates={data.rates} />;
}
