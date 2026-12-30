import { languageAlternates } from '@/i18n/routing';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Вход в панель ресторана",
  description: "Войдите в Restaurant Dom для управления рестораном.",
  alternates: { canonical: "/ru/login", languages: languageAlternates("/ru/login") },
  openGraph: { images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Restaurant Dom' }],  title: "Вход в панель ресторана", description: "Войдите в Restaurant Dom для управления рестораном.", url: "/ru/login" },
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
