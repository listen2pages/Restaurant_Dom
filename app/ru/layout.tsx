import './landing.css';
import Nav from '@/localized/ru/components/LandingNav';
import { RootHtmlShell, buildLocaleMetadata } from '@/components/RootHtmlShell';

export const metadata = buildLocaleMetadata('ru');

export default function LocaleLayout({ children }: { children: React.ReactNode }) {
  return (
    <RootHtmlShell locale="ru" nav={<Nav />}>
      {children}
    </RootHtmlShell>
  );
}
