'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Calculator, Search, Sparkles } from 'lucide-react';
import type { ContentFormat } from '@/utils/seo/types';

export interface DirectoryCardItem {
  slug: string;
  keyword: string;
  h1: string;
  subtitle: string;
  format: ContentFormat;
  stage: string;
  categoryLabel: string;
  readTime: string;
}

export default function ToolsDirectoryClient({
  items,
  stages,
}: {
  items: DirectoryCardItem[];
  stages: string[];
}) {
  const [tab, setTab] = useState<'all' | 'tool' | 'guide'>('all');
  const [stage, setStage] = useState<string>('All');
  const [query, setQuery] = useState('');

  const toolCount = useMemo(() => items.filter(i => i.format === 'tool').length, [items]);
  const guideCount = useMemo(() => items.filter(i => i.format === 'guide').length, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(item => {
      if (tab !== 'all' && item.format !== tab) return false;
      if (stage !== 'All' && item.stage !== stage) return false;
      if (!q) return true;
      return (
        item.keyword.toLowerCase().includes(q) ||
        item.h1.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [items, tab, stage, query]);

  return (
    <div>
      {/* Search + Format Tabs */}
      <div className="rounded-2xl border border-[#e4ddd1] bg-[#fffdf9] p-4 sm:p-5 shadow-[0_8px_24px_rgba(63,39,22,0.04)] mb-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['all', `All Resources (${items.length})`],
                ['tool', `Free Web Tools (${toolCount})`],
                ['guide', `Owner Guides (${guideCount})`],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setTab(val)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  tab === val
                    ? 'bg-[#19613e] text-white shadow-sm'
                    : 'border border-[#d7cfc0] bg-white text-[#3f2716] hover:border-[#19613e]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-[#756b60]" />
            <input
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search tools, calculators, guides..."
              aria-label="Search tools and guides"
              className="w-full rounded-full border border-[#d7cfc0] bg-[#faf7f2] py-2 pl-10 pr-4 text-xs font-semibold text-[#3f2716] outline-none focus:border-[#19613e] focus:bg-white"
            />
          </div>
        </div>

        {/* Stage Filter Pills */}
        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#efe8dc] pt-3.5">
          <button
            type="button"
            onClick={() => setStage('All')}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
              stage === 'All'
                ? 'bg-[#3f2716] text-white'
                : 'bg-[#f1ece2] text-[#5c3a21] hover:bg-[#e5ddd0]'
            }`}
          >
            All Stages
          </button>
          {stages.map(s => (
            <button
              key={s}
              type="button"
              onClick={() => setStage(s)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                stage === s
                  ? 'bg-[#3f2716] text-white'
                  : 'bg-[#f1ece2] text-[#5c3a21] hover:bg-[#e5ddd0]'
              }`}
            >
              {s.replace(/^\d+\.\s*/, '')}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="mb-4 flex items-center justify-between text-xs font-semibold text-[#756b60]">
        <span>
          Showing <strong className="text-[#3f2716]">{filtered.length}</strong> of {items.length} resources
        </span>
        {(tab !== 'all' || stage !== 'All' || query) ? (
          <button
            type="button"
            onClick={() => {
              setTab('all');
              setStage('All');
              setQuery('');
            }}
            className="font-bold text-[#19613e] hover:underline"
          >
            Clear filters
          </button>
        ) : null}
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#e4ddd1] bg-[#fffdf9] p-10 text-center">
          <p className="text-sm font-bold text-[#3f2716]">No matching tools or guides found.</p>
          <p className="mt-1 text-xs text-[#756b60]">Try clearing filters or searching for food cost, POS, lease, or checklists.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(item => {
            const isTool = item.format === 'tool';
            return (
              <Link
                key={item.slug}
                href={`/tools/${item.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-[#e4ddd1] bg-[#fffdf9] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[#19613e] hover:shadow-[0_12px_28px_rgba(25,97,62,0.09)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        isTool
                          ? 'bg-[#19613e]/10 text-[#19613e]'
                          : 'bg-[#f1ece2] text-[#5c3a21]'
                      }`}
                    >
                      {isTool ? <Calculator className="h-3 w-3" /> : <BookOpen className="h-3 w-3" />}
                      {isTool ? 'Free Web Tool' : 'Owner Guide'}
                    </span>
                    <span className="text-[11px] font-semibold text-[#756b60]">{item.categoryLabel}</span>
                  </div>

                  <h2 className="text-base font-extrabold leading-snug text-[#3f2716] group-hover:text-[#19613e] transition-colors">
                    {item.h1}
                  </h2>

                  <p className="mt-2 text-xs leading-relaxed text-[#756b60] line-clamp-3">
                    {item.subtitle}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#f0eae0] pt-3 text-xs font-bold text-[#19613e]">
                  <span className="inline-flex items-center gap-1">
                    {isTool ? <Sparkles className="h-3.5 w-3.5" /> : null}
                    {isTool ? 'Open Free Tool' : `Read Guide · ${item.readTime}`}
                  </span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
