import { languageAlternates } from '@/i18n/routing';
import type { Metadata } from 'next';
import { loadDemoStaff } from '@/utils/demo/server';
import DemoStaffClient from './DemoStaffClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Staff demo — schedules and pay",
  description: "Explore the team, schedule and payroll calculator. Compare hours and costs in the interactive demo.",
  alternates: { canonical: '/demo/staff', languages: languageAlternates('/demo/staff') },
  openGraph: { images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Restaurant Dom' }],  title: "Staff demo — schedules and pay", description: "Explore the team, schedule and payroll calculator. Compare hours and costs in the interactive demo.", url: '/demo/staff' },
};

export default async function DemoStaffPage() {
  const data = await loadDemoStaff();
  return <DemoStaffClient members={data.members} shifts={data.shifts} initialRates={data.rates} />;
}
