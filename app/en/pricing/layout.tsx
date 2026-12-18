import { languageAlternates } from '@/i18n/routing';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Plan — $199 / month",
  description: "Full access to restaurant management tools for $199 monthly or $1,990 yearly (2 months free).",
  alternates: { canonical: '/pricing', languages: languageAlternates('/pricing') },
  openGraph: {
    title: "Plan — $199 / month — Restaurant Dom",
    description: "Full access to restaurant management tools for $199 monthly or $1,990 yearly (2 months free).",
    url: '/pricing',
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
