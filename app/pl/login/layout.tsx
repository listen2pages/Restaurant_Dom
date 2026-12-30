import { languageAlternates } from '@/i18n/routing';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Logowanie do panelu restauracji',
  description: "Zaloguj się do Restaurant Dom, aby zarządzać swoją restauracją.",
  alternates: { canonical: "/pl/login", languages: languageAlternates("/pl/login") },
  openGraph: { images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Restaurant Dom' }],  title: 'Logowanie do panelu restauracji', description: "Zaloguj się do Restaurant Dom, aby zarządzać swoją restauracją.", url: "/pl/login" },
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
