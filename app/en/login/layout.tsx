import { languageAlternates } from '@/i18n/routing';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Restaurant dashboard sign-in",
  description: "Sign in to Restaurant Dom to manage your restaurant.",
  alternates: { canonical: '/login', languages: languageAlternates('/login') },
  openGraph: { images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Restaurant Dom' }],  title: "Restaurant dashboard sign-in", description: "Sign in to Restaurant Dom to manage your restaurant.", url: '/login' },
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
