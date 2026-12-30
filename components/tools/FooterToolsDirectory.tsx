import React from 'react';
import Link from 'next/link';
import { SEO_GUIDES, SEO_TOOLS } from '@/utils/seo/catalog';

function titleCaseKeyword(kw: string): string {
  return kw
    .split(' ')
    .map(w => {
      const lower = w.toLowerCase();
      if (lower === 'gms') return 'GMs';
      if (lower === 'vs') return 'vs';
      const upper = ['pos', 'seo', 'sba', 'ada', 'cfm', 'excel', 'bbq'];
      if (upper.includes(lower)) return w.toUpperCase();
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join(' ');
}

export default function FooterToolsDirectory() {
  return (
    <section
      aria-label="Free Restaurant Tools and Owner Guides Directory"
      className="border-t border-[#e4ddd1] bg-[#f7f2e8]/70 py-12"
    >
      <div className="landing-wrap">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#19613e]">
              Free Resource Hub · 100% Free With Account
            </span>
            <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#3f2716]">
              Free Restaurant Tools &amp; Owner Guides
            </h2>
          </div>
          <Link
            href="/tools"
            className="text-xs font-bold text-[#19613e] underline underline-offset-4 hover:text-[#10472c]"
          >
            Browse all {SEO_TOOLS.length + SEO_GUIDES.length} Tools &amp; Guides →
          </Link>
        </div>

        <div className="grid gap-10 lg:grid-cols-12">
          {/* 32 Free No-Login Tools */}
          <div className="lg:col-span-5">
            <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#3f2716]">
              Free Interactive Web Tools ({SEO_TOOLS.length})
            </h3>
            <ul className="grid gap-x-4 gap-y-1.5 sm:grid-cols-2 text-xs">
              {SEO_TOOLS.map(tool => (
                <li key={tool.slug}>
                  <Link
                    href={`/tools/${tool.slug}`}
                    className="text-[#5c3a21] hover:text-[#19613e] hover:underline"
                  >
                    {titleCaseKeyword(tool.keyword)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Restaurant Owner Guides */}
          <div className="lg:col-span-7">
            <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#3f2716]">
              Restaurant Owner Guides ({SEO_GUIDES.length})
            </h3>
            <ul className="grid gap-x-4 gap-y-1.5 sm:grid-cols-2 md:grid-cols-3 text-xs">
              {SEO_GUIDES.map(guide => (
                <li key={guide.slug}>
                  <Link
                    href={`/tools/${guide.slug}`}
                    className="text-[#5c3a21] hover:text-[#19613e] hover:underline"
                  >
                    {titleCaseKeyword(guide.keyword)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
