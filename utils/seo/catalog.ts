import { TOOLS_CONTENT } from './tools-content';
import { GUIDES_PART_1 } from './guides-part1';
import { GUIDES_PART_2 } from './guides-part2';
import { GUIDES_DESIGN_LAYOUT } from './guides-design-layout';
import type { SeoPageItem } from './types';

export const SEO_TOOLS: SeoPageItem[] = TOOLS_CONTENT;
export const SEO_GUIDES: SeoPageItem[] = [...GUIDES_PART_1, ...GUIDES_PART_2, ...GUIDES_DESIGN_LAYOUT];
export const ALL_SEO_PAGES: SeoPageItem[] = [...SEO_TOOLS, ...SEO_GUIDES];

const PAGE_MAP = new Map<string, SeoPageItem>(ALL_SEO_PAGES.map(item => [item.slug, item]));

export function getSeoPageBySlug(slug: string): SeoPageItem | undefined {
  return PAGE_MAP.get(slug);
}

export function getRelatedPages(item: SeoPageItem, limit = 6): SeoPageItem[] {
  const picked: SeoPageItem[] = [];
  const seen = new Set<string>([item.slug]);

  for (const slug of item.relatedSlugs) {
    const match = PAGE_MAP.get(slug);
    if (match && !seen.has(match.slug)) {
      picked.push(match);
      seen.add(match.slug);
    }
    if (picked.length >= limit) return picked;
  }

  for (const candidate of ALL_SEO_PAGES) {
    if (!seen.has(candidate.slug) && candidate.stage === item.stage) {
      picked.push(candidate);
      seen.add(candidate.slug);
      if (picked.length >= limit) return picked;
    }
  }

  return picked;
}

export const SEO_STAGES: string[] = [...new Set(ALL_SEO_PAGES.map(p => p.stage))].sort();
