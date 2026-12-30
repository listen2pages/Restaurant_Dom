import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Image as ImageIcon,
  Sparkles,
} from 'lucide-react';
import { ALL_SEO_PAGES } from '@/utils/seo/catalog';
import { buildGuideImageAlt, getGuideImageMeta } from '@/utils/seo/guide-images';
import type { SeoPageItem } from '@/utils/seo/types';
import { RichText } from './RichText';
import ToolRenderer from './ToolRenderer';
import AiDesignGenerator from './AiDesignGenerator';

export default function SeoPageLayout({
  item,
  related,
}: {
  item: SeoPageItem;
  related: SeoPageItem[];
}) {
  const isTool = item.format === 'tool';

  return (
    <div className="min-h-screen bg-[#faf7f2] text-[#3f2716]">
      <div className="mx-auto max-w-5xl px-5 sm:px-8 pt-8 pb-20">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#756b60] print:hidden">
          <Link href="/" className="hover:text-[#19613e] transition-colors">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 opacity-60" />
          <Link href="/tools" className="hover:text-[#19613e] transition-colors">
            Tools &amp; Guides
          </Link>
          <ChevronRight className="h-3.5 w-3.5 opacity-60" />
          <span className="text-[#3f2716] capitalize">{item.keyword}</span>
        </nav>

        {/* Hero Header */}
        <header className="mb-8">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                isTool ? 'bg-[#19613e] text-white' : 'bg-[#f1ece2] text-[#5c3a21]'
              }`}
            >
              {isTool ? <Calculator className="h-3.5 w-3.5" /> : <BookOpen className="h-3.5 w-3.5" />}
              {isTool ? 'Free Interactive Web Tool' : 'Restaurant Owner Guide'}
            </span>
            <span className="rounded-full border border-[#e4ddd1] bg-white px-3 py-1 text-xs font-semibold text-[#5c3a21]">
              {item.stage.replace(/^\d+\.\s*/, '')}
            </span>
            <span className="text-xs font-semibold text-[#756b60]">{item.readTime} · Updated 2026</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-[1.14] text-[#3f2716]">
            {item.h1}
          </h1>

          <p className="mt-4 max-w-3xl text-base sm:text-lg leading-relaxed text-[#5c3a21]">
            {item.subtitle}
          </p>
        </header>

        {/* Interactive No-Login Web Tool (for all 32 Tool pages) */}
        {isTool && item.toolEngine ? (
          <div className="mb-10">
            <ToolRenderer slug={item.slug} engine={item.toolEngine} />
          </div>
        ) : null}

        {/* Key Takeaways (Featured Snippet / AEO Box) */}
        <section
          aria-label="Key takeaways"
          className="mb-10 rounded-2xl border border-[#19613e]/25 bg-[#19613e]/[0.04] p-5 sm:p-6"
        >
          <div className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#19613e]">
            <Sparkles className="h-4 w-4" />
            Key Takeaways
          </div>
          <ul className="space-y-2.5 text-sm leading-relaxed text-[#3f2716]">
            {item.keyTakeaways.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#19613e]" />
                <span>
                  <RichText text={point} />
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Jump Links TOC */}
        {item.sections.length > 1 ? (
          <nav
            aria-label="On this page"
            className="mb-10 rounded-xl border border-[#e4ddd1] bg-[#fffdf9] px-5 py-4 print:hidden"
          >
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#756b60] mb-2">
              In This {isTool ? 'Tool Guide' : 'Article'}
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs font-bold text-[#19613e]">
              {item.sections.map(sec => (
                <a key={sec.id} href={`#${sec.id}`} className="hover:underline">
                  {sec.heading}
                </a>
              ))}
              {item.aiDesignStudio ? (
                <a href="#ai-design-studio" className="hover:underline">
                  AI Design Generator
                </a>
              ) : null}
              <a href="#faq" className="hover:underline">
                Frequently Asked Questions
              </a>
            </div>
          </nav>
        ) : null}

        {/* Main Editorial Article */}
        <article className="space-y-10">
          {item.sections.map((sec, secIdx) => {
            const imgMeta = sec.image ? getGuideImageMeta(sec.image.filename) : null;
            return (
            <section key={sec.id} id={sec.id} className="scroll-mt-28">
              <h2 className="text-2xl font-extrabold tracking-tight text-[#3f2716] mb-4">
                {sec.heading}
              </h2>

              <div className="space-y-4 text-[15px] leading-[1.8] text-[#5c3a21]">
                {sec.paragraphs.map((p, idx) => (
                  <p key={idx}>
                    <RichText text={p} />
                  </p>
                ))}
              </div>

              {sec.image ? (
                <figure className="mt-6">
                  {imgMeta ? (
                    <Image
                      src={imgMeta.src}
                      alt={buildGuideImageAlt(item.h1, sec.heading)}
                      width={imgMeta.width}
                      height={imgMeta.height}
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 92vw, 960px"
                      priority={secIdx === 0}
                      quality={85}
                      className="w-full h-auto rounded-xl border border-[#e4ddd1] bg-white"
                    />
                  ) : (
                    <div
                      className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#c9b99b] bg-[#f7f2e8]/80 px-6 py-12 text-center"
                      style={{
                        backgroundImage:
                          'linear-gradient(to right, rgba(25,97,62,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(25,97,62,0.05) 1px, transparent 1px)',
                        backgroundSize: '28px 28px',
                      }}
                    >
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#19613e]/10 text-[#19613e]">
                        <ImageIcon className="h-6 w-6" />
                      </span>
                      <span className="mt-3 inline-flex items-center rounded-full bg-white px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#19613e] border border-[#e4ddd1]">
                        Image Placeholder
                      </span>
                      <code className="mt-2.5 rounded-lg border border-[#d7cfc0] bg-white px-3 py-1.5 text-xs font-bold text-[#3f2716]">
                        public/guides/{sec.image.filename}
                      </code>
                      <p className="mt-3 max-w-xl text-xs leading-relaxed text-[#5c3a21]">
                        {sec.image.visualBrief}
                      </p>
                    </div>
                  )}
                  <figcaption className="mt-2 text-center text-xs text-[#756b60]">
                    {sec.image.caption}
                  </figcaption>
                </figure>
              ) : null}

              {sec.bullets && sec.bullets.length > 0 ? (
                <ul className="mt-5 space-y-2.5 rounded-xl border border-[#e4ddd1] bg-[#fffdf9] p-5 text-sm leading-relaxed text-[#3f2716]">
                  {sec.bullets.map((b, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#19613e]" />
                      <span>
                        <RichText text={b} />
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}

              {sec.table ? (
                <div className="mt-5 overflow-x-auto rounded-xl border border-[#e4ddd1] bg-white">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-[#f7f2e8] text-[#3f2716] font-bold">
                      <tr>
                        {sec.table.headers.map(h => (
                          <th key={h} className="px-4 py-3 border-b border-[#e4ddd1]">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#efe8dc] text-[#5c3a21]">
                      {sec.table.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-[#faf7f2]/60">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`px-4 py-3 ${cIdx === 0 ? 'font-bold text-[#3f2716]' : ''}`}
                            >
                              <RichText text={cell} />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}

              {sec.callout ? (
                <div className="mt-5 rounded-xl border-l-4 border-[#19613e] bg-[#f7f2e8] p-4">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#19613e]">
                    {sec.callout.title}
                  </div>
                  <p className="mt-1 text-sm text-[#3f2716]">
                    <RichText text={sec.callout.body} />
                  </p>
                </div>
              ) : null}
            </section>
            );
          })}
        </article>

        {/* AI Design Studio (Have a design idea?) */}
        {item.aiDesignStudio ? (
          <AiDesignGenerator
            slug={item.slug}
            pageTitle={item.h1}
            config={item.aiDesignStudio}
          />
        ) : null}

        {/* Official External Sources */}
        {item.externalRefs.length > 0 ? (
          <section
            aria-label="Official sources and references"
            className="mt-12 rounded-2xl border border-[#e4ddd1] bg-[#fffdf9] p-5 sm:p-6"
          >
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#3f2716] mb-3">
              Verified Sources &amp; Official Resources
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {item.externalRefs.map(ref => (
                <li key={ref.url} className="rounded-xl border border-[#efe8dc] bg-[#faf7f2] p-3.5">
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#19613e] hover:underline"
                  >
                    {ref.label}
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                  <p className="mt-1 text-xs text-[#756b60]">{ref.note}</p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {/* FAQ Section */}
        {item.faqs.length > 0 ? (
          <section id="faq" className="mt-12 scroll-mt-28">
            <h2 className="text-2xl font-extrabold tracking-tight text-[#3f2716] mb-4">
              Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {item.faqs.map(faq => (
                <details
                  key={faq.question}
                  className="group rounded-xl border border-[#e4ddd1] bg-[#fffdf9] px-5 py-4"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm sm:text-base font-bold text-[#3f2716]">
                    <span>{faq.question}</span>
                    <ChevronDown className="h-4 w-4 shrink-0 text-[#19613e] transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-[#5c3a21]">
                    <RichText text={faq.answer} />
                  </p>
                </details>
              ))}
            </div>
          </section>
        ) : null}

        {/* Contextual Restaurant Dom CTA */}
        <section className="mt-12 rounded-2xl bg-[#124a30] px-6 py-8 sm:px-8 text-white print:hidden">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl">
              <div className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#e8c46d]">
                Restaurant Dom Operating System
              </div>
              <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white">
                {item.cta.headline}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/85">{item.cta.copy}</p>
            </div>
            <Link
              href="/"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#e8c46d] px-5 py-3.5 text-sm font-extrabold text-[#124a30] transition hover:bg-[#f0d284]"
            >
              Try Restaurant Dom
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* Related Internal Links */}
        {related.length > 0 ? (
          <section className="mt-14 print:hidden" aria-label="Related tools and guides">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-extrabold tracking-tight text-[#3f2716]">
                Related Tools &amp; Guides
              </h2>
              <Link
                href="/tools"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#19613e] hover:underline"
              >
                Browse all {ALL_SEO_PAGES.length} resources <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map(rel => (
                <Link
                  key={rel.slug}
                  href={`/tools/${rel.slug}`}
                  className="group flex flex-col justify-between rounded-xl border border-[#e4ddd1] bg-[#fffdf9] p-4 transition hover:border-[#19613e] hover:shadow-sm"
                >
                  <div>
                    <span className="inline-block rounded-full bg-[#f1ece2] px-2.5 py-0.5 text-[10px] font-bold text-[#5c3a21] mb-2">
                      {rel.format === 'tool' ? 'Free Tool' : 'Guide'} · {rel.categoryLabel}
                    </span>
                    <h3 className="text-sm font-extrabold leading-snug text-[#3f2716] group-hover:text-[#19613e]">
                      {rel.h1}
                    </h3>
                  </div>
                  <div className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#19613e]">
                    {rel.format === 'tool' ? 'Open Tool' : 'Read Guide'}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {/* Clean Footer */}
        <footer className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-[#e4ddd1] pt-6 text-xs text-[#756b60] print:hidden">
          <div>
            <strong className="text-[#19613e]">Restaurant Dom</strong> — Free Tools &amp; Guides for Restaurant Owners
          </div>
          <nav aria-label="Footer links" className="flex flex-wrap gap-5 font-semibold">
            <Link href="/" className="hover:text-[#19613e]">Home</Link>
            <Link href="/tools" className="hover:text-[#19613e]">All Tools &amp; Guides</Link>
            <Link href="/demo" className="hover:text-[#19613e]">Demo</Link>
            <Link href="/pricing" className="hover:text-[#19613e]">Pricing</Link>
            <Link href="/pricing#contact-support" className="hover:text-[#19613e]">Contact support</Link>
            <Link href="/privacy-policy" className="hover:text-[#19613e]">Privacy</Link>
            <Link href="/terms" className="hover:text-[#19613e]">Terms</Link>
          </nav>
        </footer>
      </div>
    </div>
  );
}
