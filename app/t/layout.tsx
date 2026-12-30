import type { Metadata } from 'next';
import { RootHtmlShell, buildLocaleMetadata } from '@/components/RootHtmlShell';

export const metadata: Metadata = {
  ...buildLocaleMetadata('en'),
  robots: { index: false, follow: false },
};

export default function TableLayout({ children }: { children: React.ReactNode }) {
  return <RootHtmlShell locale="en">{children}</RootHtmlShell>;
}
