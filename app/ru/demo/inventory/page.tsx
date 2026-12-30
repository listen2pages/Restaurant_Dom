import { languageAlternates } from '@/i18n/routing';
import type { Metadata } from 'next';
import { loadDemoInventory } from '@/utils/demo/server';
import { today } from '@/utils/workspace/dates';
import DemoInventoryClient from './DemoInventoryClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Демо склада — остатки, отходы и стоимость потерь",
  description: "Изучите демо склада ресторана. Сравнивайте остатки, закупки, расход и стоимость потерь в интерактивном режиме.",
  alternates: { canonical: "/ru/demo/inventory", languages: languageAlternates("/ru/demo/inventory") },
  openGraph: { images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Restaurant Dom' }],  title: "Демо склада ресторана", description: "Остатки, отходы и стоимость потерь в одном демо.", url: "/ru/demo/inventory" },
};

export default async function DemoInventoryPage() {
  const data = await loadDemoInventory();
  return <DemoInventoryClient items={data.items} initialMovements={data.movements} referenceDate={today()} />;
}
