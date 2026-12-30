import { languageAlternates } from '@/i18n/routing';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
export const metadata: Metadata = {
  title: 'Demo panelu restauracji — analityka sprzedaży',
  description: 'Poznaj przykładowy panel sprzedaży restauracji. Analizuj przychód, produkty i kanały zamówień w wersji demonstracyjnej.',
  alternates: { canonical: "/pl/demo/panel", languages: languageAlternates("/pl/demo/panel") },
  openGraph: { images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Restaurant Dom' }],  title: 'Demo panelu restauracji', description: 'Przykładowe wyniki sprzedaży i interaktywne wykresy restauracji.', url: "/pl/demo/panel" },
};
export default function Layout({ children }: { children: ReactNode }) { return children; }
