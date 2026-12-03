import { languageAlternates } from '@/i18n/routing';
export const metadata = {
 alternates: { canonical: "/demo-live", languages: languageAlternates("/demo-live") },
  title: "Live Demo — Table Ordering",
  robots: { index: true, follow: true },
};

export default function DemoLiveLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
