import { languageAlternates } from '@/i18n/routing';
import type { Metadata } from 'next';
import { loadDemoKitchen } from '@/utils/demo/server';
import DemoKitchenClient from './DemoKitchenClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Kitchen demo — recipes and portion costs",
  description: "Explore sample dish cards, recipes, ingredient costs and margins. Discover kitchen management tools.",
  alternates: { canonical: '/demo/kitchen', languages: languageAlternates('/demo/kitchen') },
  openGraph: { images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Restaurant Dom' }],  title: "Kitchen demo — recipes and portion costs", description: "Explore sample dish cards, recipes, ingredient costs and margins. Discover kitchen management tools.", url: '/demo/kitchen' },
};

export default async function DemoKitchenPage() {
  const data = await loadDemoKitchen();
  return <DemoKitchenClient items={data.items} ingredients={data.ingredients} />;
}
