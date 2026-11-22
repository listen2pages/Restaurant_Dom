import { languageAlternates } from '@/i18n/routing';
import type { Metadata } from 'next';
import MenuClient from './MenuClient';

export const metadata: Metadata = {
  title: 'Demo kuchni — receptury i koszty porcji',
  description: 'Poznaj przykładowe karty dań, receptury, koszty składników oraz marże. Odkryj możliwości zarządzania kuchnią.',
  alternates: { canonical: "/pl/demo/kitchen", languages: languageAlternates("/pl/demo/kitchen") },
  openGraph: { title: 'Demo kuchni — receptury i koszty porcji', description: 'Poznaj przykładowe karty dań, receptury, koszty składników oraz marże. Odkryj możliwości zarządzania kuchnią.', url: "/pl/demo/kitchen" },
};

export default function Page() { return <MenuClient />; }
