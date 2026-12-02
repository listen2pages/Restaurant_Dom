import { languageAlternates } from '@/i18n/routing';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Plan — $99 / month",
  description: "Full access to restaurant management tools for $99 monthly or $990 yearly (2 months free).",
  alternates: { canonical: '/pricing', languages: languageAlternates('/pricing') },
  openGraph: {
    title: "Plan — $99 / month — Restaurant Dom",
    description: "Full access to restaurant management tools for $99 monthly or $990 yearly (2 months free).",
    url: '/pricing',
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
