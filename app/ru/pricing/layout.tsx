import { languageAlternates } from '@/i18n/routing';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Тариф — $99 / месяц",
  description: "Полный доступ к инструментам управления рестораном за $99 в месяц или $990 в год (2 месяца бесплатно).",
  alternates: { canonical: "/ru/pricing", languages: languageAlternates("/ru/pricing") },
  openGraph: {
    title: "Тариф — $99 / месяц — Restaurant Dom",
    description: "Полный доступ к инструментам управления рестораном за $99 в месяц или $990 в год (2 месяца бесплатно).",
    url: "/ru/pricing",
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
