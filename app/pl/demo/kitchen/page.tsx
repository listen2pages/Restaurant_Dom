import { languageAlternates } from '@/i18n/routing';
import type { Metadata } from 'next';
import { loadDemoKitchen } from '@/utils/demo/server';
import DemoKitchenClient from './DemoKitchenClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Demo kuchni — receptury i koszty porcji',
  description: 'Poznaj przykładowe karty dań, receptury, koszty składników oraz marże. Odkryj możliwości zarządzania kuchnią.',
  alternates: { canonical: "/pl/demo/kitchen", languages: languageAlternates("/pl/demo/kitchen") },
  openGraph: { images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Restaurant Dom' }],  title: 'Demo kuchni — receptury i koszty porcji', description: 'Poznaj przykładowe karty dań, receptury, koszty składników oraz marże. Odkryj możliwości zarządzania kuchnią.', url: "/pl/demo/kitchen" },
};

export default async function DemoKitchenPage() {
  const data = await loadDemoKitchen();
  return <DemoKitchenClient items={data.items} ingredients={data.ingredients} />;
}
