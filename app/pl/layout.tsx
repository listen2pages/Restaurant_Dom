import './landing.css';
import Nav from '@/localized/pl/components/LandingNav';
import { RootHtmlShell, buildLocaleMetadata } from '@/components/RootHtmlShell';

export const metadata = buildLocaleMetadata('pl');

export default function LocaleLayout({ children }: { children: React.ReactNode }) {
  return (
    <RootHtmlShell locale="pl" nav={<Nav />}>
      {children}
    </RootHtmlShell>
  );
}
