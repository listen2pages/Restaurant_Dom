import { languageAlternates } from '@/i18n/routing';
import type { Metadata } from 'next';
import StaffClient from './StaffClient';

export const metadata: Metadata = {
  title: 'Demo personelu — grafik i wynagrodzenia',
  description: 'Przeglądaj zespół, grafik pracy i kalkulator wynagrodzeń. Porównuj godziny i koszty w interaktywnej wersji demonstracyjnej.',
  alternates: { canonical: "/pl/demo/staff", languages: languageAlternates("/pl/demo/staff") },
  openGraph: { title: 'Demo personelu — grafik i wynagrodzenia', description: 'Przeglądaj zespół, grafik pracy i kalkulator wynagrodzeń. Porównuj godziny i koszty w interaktywnej wersji demonstracyjnej.', url: "/pl/demo/staff" },
};

export default function Page() { return <StaffClient />; }
