import type { Metadata } from 'next';
import { loadDemoInventory } from '@/utils/demo/server';
import { today } from '@/utils/workspace/dates';
import DemoInventoryClient from './DemoInventoryClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Demo magazynu — zapasy, odpady i koszty strat',
  description: 'Sprawdź demo magazynu restauracji. Porównaj stany, zakupy, zużycie i koszty strat w wersji demonstracyjnej.',
  alternates: { canonical: '/demo/inventory' },
  openGraph: { title: 'Demo magazynu restauracji', description: 'Zapasy, odpady i koszt strat w jednym widoku demonstracyjnym.', url: '/demo/inventory' },
};

export default async function DemoInventoryPage() {
  const data = await loadDemoInventory();
  return <DemoInventoryClient items={data.items} initialMovements={data.movements} referenceDate={today()} />;
}
