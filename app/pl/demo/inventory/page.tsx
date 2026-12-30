import { languageAlternates } from '@/i18n/routing';
import type { Metadata } from 'next';
import { loadDemoInventory } from '@/utils/demo/server';
import { today } from '@/utils/workspace/dates';
import DemoInventoryClient from './DemoInventoryClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Demo magazynu — zapasy, odpady i koszty strat',
  description: 'Sprawdź demo magazynu restauracji. Porównaj stany, zakupy, zużycie i koszty strat w wersji demonstracyjnej.',
  alternates: { canonical: "/pl/demo/inventory", languages: languageAlternates("/pl/demo/inventory") },
  openGraph: { images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Restaurant Dom' }],  title: 'Demo magazynu restauracji', description: 'Zapasy, odpady i koszt strat w jednym widoku demonstracyjnym.', url: "/pl/demo/inventory" },
};

export default async function DemoInventoryPage() {
  const data = await loadDemoInventory();
  return <DemoInventoryClient items={data.items} initialMovements={data.movements} referenceDate={today()} />;
}
