import { languageAlternates } from '@/i18n/routing';
import type { Metadata } from 'next';
import { loadDemoInventory } from '@/utils/demo/server';
import { today } from '@/utils/workspace/dates';
import DemoInventoryClient from './DemoInventoryClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Inventory demo — stock, waste and loss costs",
  description: "Explore the restaurant inventory demo. Compare stock, purchases, usage and waste costs in the interactive preview.",
  alternates: { canonical: '/demo/inventory', languages: languageAlternates('/demo/inventory') },
  openGraph: { images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Restaurant Dom' }],  title: "Restaurant inventory demo", description: "Stock, waste and loss costs in one demo view.", url: '/demo/inventory' },
};

export default async function DemoInventoryPage() {
  const data = await loadDemoInventory();
  return <DemoInventoryClient items={data.items} initialMovements={data.movements} referenceDate={today()} />;
}
