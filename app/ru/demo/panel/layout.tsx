import { languageAlternates } from '@/i18n/routing';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
export const metadata: Metadata = {
  title: "Демо панели ресторана — аналитика продаж",
  description: "Посмотрите пример панели продаж ресторана. Анализируйте выручку, товары и каналы заказов в демо.",
  alternates: { canonical: "/ru/demo/panel", languages: languageAlternates("/ru/demo/panel") },
  openGraph: { images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Restaurant Dom' }],  title: "Демо панели ресторана", description: "Примеры результатов продаж ресторана и интерактивные графики.", url: "/ru/demo/panel" },
};
export default function Layout({ children }: { children: ReactNode }) { return children; }
