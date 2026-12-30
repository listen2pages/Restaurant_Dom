import { languageAlternates } from '@/i18n/routing';
import type { Metadata } from 'next';
import { loadDemoKitchen } from '@/utils/demo/server';
import DemoKitchenClient from './DemoKitchenClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Демо кухни — рецептуры и себестоимость порций",
  description: "Изучите примеры карточек блюд, рецептур, цен ингредиентов и маржи. Откройте инструменты управления кухней.",
  alternates: { canonical: "/ru/demo/kitchen", languages: languageAlternates("/ru/demo/kitchen") },
  openGraph: { images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Restaurant Dom' }],  title: "Демо кухни — рецептуры и себестоимость порций", description: "Изучите примеры карточек блюд, рецептур, цен ингредиентов и маржи. Откройте инструменты управления кухней.", url: "/ru/demo/kitchen" },
};

export default async function DemoKitchenPage() {
  const data = await loadDemoKitchen();
  return <DemoKitchenClient items={data.items} ingredients={data.ingredients} />;
}
