import { languageAlternates } from '@/i18n/routing';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Oferta — $99 / miesiąc',
  description: 'Pełny dostęp do narzędzi zarządzania restauracją za $99 miesięcznie lub $990 rocznie (2 miesiące gratis).',
  alternates: { canonical: "/pl/cennik", languages: languageAlternates("/pl/cennik") },
  openGraph: {
    title: "Oferta — $99 / miesiąc — alxorithm",
    description: 'Pełny dostęp do narzędzi zarządzania restauracją za $99 miesięcznie lub $990 rocznie (2 miesiące gratis).',
    url: "/pl/cennik",
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
