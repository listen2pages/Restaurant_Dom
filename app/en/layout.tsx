import './landing.css';
import Nav from '@/localized/en/components/LandingNav';
import { RootHtmlShell, buildLocaleMetadata } from '@/components/RootHtmlShell';

export const metadata = buildLocaleMetadata('en');

export default function LocaleLayout({ children }: { children: React.ReactNode }) {
  return (
    <RootHtmlShell locale="en" nav={<Nav />}>
      {children}
    </RootHtmlShell>
  );
}
