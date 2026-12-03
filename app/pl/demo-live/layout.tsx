import { languageAlternates } from '@/i18n/routing';
export const metadata = {
 alternates: { canonical: "/pl/demo-live", languages: languageAlternates("/demo-live") },
  title: 'Demo Live — Zamówienia ze stolika',
  robots: { index: true, follow: true },
};

export default function DemoLiveLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
