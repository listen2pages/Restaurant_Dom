import { languageAlternates } from '@/i18n/routing';
import type { Metadata } from 'next';
import StaffClient from './StaffClient';

export const metadata: Metadata = {
  title: "Демо персонала — график и зарплаты",
  description: "Изучите команду, график и калькулятор зарплат. Сравнивайте часы и затраты в интерактивном демо.",
  alternates: { canonical: "/ru/demo/staff", languages: languageAlternates("/ru/demo/staff") },
  openGraph: { title: "Демо персонала — график и зарплаты", description: "Изучите команду, график и калькулятор зарплат. Сравнивайте часы и затраты в интерактивном демо.", url: "/ru/demo/staff" },
};

export default function Page() { return <StaffClient />; }
