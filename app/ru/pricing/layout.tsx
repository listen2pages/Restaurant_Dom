import { languageAlternates } from '@/i18n/routing';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Тариф — $199 / месяц",
  description: "Полный доступ к инструментам управления рестораном за $199 в месяц или $1,990 в год (2 месяца бесплатно).",
  alternates: { canonical: "/ru/pricing", languages: languageAlternates("/ru/pricing") },
  openGraph: { images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Restaurant Dom' }], 
    title: "Тариф — $199 / месяц — Restaurant Dom",
    description: "Полный доступ к инструментам управления рестораном за $199 в месяц или $1,990 в год (2 месяца бесплатно).",
    url: "/ru/pricing",
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
