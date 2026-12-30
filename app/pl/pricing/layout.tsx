import { languageAlternates } from '@/i18n/routing';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Oferta — $199 / miesiąc',
  description: 'Pełny dostęp do narzędzi zarządzania restauracją za $199 miesięcznie lub $1,990 rocznie (2 miesiące gratis).',
  alternates: { canonical: "/pl/pricing", languages: languageAlternates("/pl/pricing") },
  openGraph: { images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Restaurant Dom' }], 
    title: "Oferta — $199 / miesiąc — Restaurant Dom",
    description: 'Pełny dostęp do narzędzi zarządzania restauracją za $199 miesięcznie lub $1,990 rocznie (2 miesiące gratis).',
    url: "/pl/pricing",
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
