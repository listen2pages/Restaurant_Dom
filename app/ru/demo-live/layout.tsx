import { languageAlternates } from '@/i18n/routing';
export const metadata = {
 alternates: { canonical: "/ru/demo-live", languages: languageAlternates("/demo-live") },
  title: "Демо Live — Заказы за столиком",
  robots: { index: true, follow: true },
};

export default function DemoLiveLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
