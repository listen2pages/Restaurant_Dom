import type { Metadata } from 'next';
import Link from "@/i18n/navigation";
import { ArrowRight, Calculator, BookOpen } from 'lucide-react';
import { ALL_SEO_PAGES, SEO_GUIDES, SEO_STAGES, SEO_TOOLS } from '@/utils/seo/catalog';
import { BASE_URL } from '@/i18n/routing';
import ToolsDirectoryClient, { type DirectoryCardItem } from '@/components/tools/ToolsDirectoryClient';

const title = 'Free Restaurant Tools & Owner Guides';
const description =
  `${SEO_TOOLS.length} free interactive restaurant calculators, templates, and checklists plus ${SEO_GUIDES.length} expert restaurant owner guides covering food cost, POS, leases, permits, staffing, and marketing.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/tools' },
  openGraph: { images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Restaurant Dom' }], 
    title,
    description,
    url: '/tools',
    type: 'website',
    siteName: 'Restaurant Dom',
  },
  twitter: { images: ['/opengraph-image'], 
    card: 'summary_large_image',
    title,
    description,
  },
};

export default function ToolsHubPage() {
  const cards: DirectoryCardItem[] = ALL_SEO_PAGES.map(p => ({
    slug: p.slug,
    keyword: p.keyword,
    h1: p.h1,
    subtitle: p.subtitle,
    format: p.format,
    stage: p.stage,
    categoryLabel: p.categoryLabel,
    readTime: p.readTime,
  }));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${BASE_URL}/tools#collection`,
        name: title,
        description,
        url: `${BASE_URL}/tools`,
        inLanguage: 'en',
        isPartOf: { '@id': `${BASE_URL}/#organization` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
          { '@type': 'ListItem', position: 2, name: 'Tools', item: `${BASE_URL}/tools` },
        ],
      },
      {
        '@type': 'ItemList',
        name: 'Restaurant Dom Free Tools and Guides',
        numberOfItems: ALL_SEO_PAGES.length,
        itemListElement: ALL_SEO_PAGES.map((p, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: p.h1,
          url: `${BASE_URL}/tools/${p.slug}`,
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#faf7f2] text-[#3f2716]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <main className="mx-auto max-w-6xl px-5 sm:px-8 pt-12 pb-20">
        {/* Hero */}
        <header className="mb-10 max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#19613e]/10 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#19613e]">
            Free Hospitality Library · Free Account Access
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.1] text-[#3f2716]">
            Tools &amp; Guides Built for Profitable Restaurant Owners
          </h1>
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#5c3a21]">
            Run exact recipe costing, menu engineering, startup budgets, shift schedules, and health inspection audits right in your browser—paired with {SEO_GUIDES.length} deep operational guides.
          </p>

          <div className="mt-6 flex flex-wrap gap-3 text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#e4ddd1] bg-[#fffdf9] px-3.5 py-2 text-[#19613e]">
              <Calculator className="h-4 w-4" />
              {SEO_TOOLS.length} Free Interactive Web Tools
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#e4ddd1] bg-[#fffdf9] px-3.5 py-2 text-[#5c3a21]">
              <BookOpen className="h-4 w-4" />
              {SEO_GUIDES.length} Deep Restaurant Owner Guides
            </span>
          </div>
        </header>

        {/* Interactive Filterable Cards Directory */}
        <ToolsDirectoryClient items={cards} stages={SEO_STAGES} />

        {/* Bottom CTA */}
        <section className="mt-16 rounded-2xl bg-[#124a30] p-7 sm:p-10 text-white">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl">
              <div className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#e8c46d]">
                Ready to Automate Everything?
              </div>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-tight">
                Run POS analytics, recipes, inventory &amp; scheduling in one system.
              </h2>
              <p className="mt-2 text-sm text-white/85">
                Discover how Restaurant Dom brings POS analytics, recipe costing, inventory, scheduling, and NFC table ordering into one platform.
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#e8c46d] px-6 py-3.5 text-sm font-extrabold text-[#124a30] transition hover:bg-[#f0d284]"
            >
              Try Restaurant Dom
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        <footer className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[#e4ddd1] pt-6 text-xs text-[#756b60]">
          <div>
            <strong className="text-[#19613e]">Restaurant Dom</strong> — Modern Restaurant Operating System
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-5 font-semibold">
            <Link href="/" className="hover:text-[#19613e]">Home</Link>
            <Link href="/demo-live" className="hover:text-[#19613e]">{"Live Demo"}</Link>
            <Link href="/demo" className="hover:text-[#19613e]">{"Demo"}</Link>
            <Link href="/pricing" className="hover:text-[#19613e]">Pricing</Link>
            <Link href="/pricing#contact-support" className="hover:text-[#19613e]">Contact support</Link>
            <Link href="/privacy-policy" className="hover:text-[#19613e]">Privacy</Link>
            <Link href="/terms" className="hover:text-[#19613e]">Terms</Link>
          </nav>
        </footer>
      </main>
    </div>
  );
}
