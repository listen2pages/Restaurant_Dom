export type ContentFormat = 'tool' | 'guide';

export type ToolEngineGroup = 'calculator' | 'generator' | 'checklist';

export type CtaTarget =
  | { label: string; href: string; headline: string; copy: string };

export interface ExternalRef {
  label: string;
  url: string;
  note: string;
}

export interface TableBlock {
  headers: string[];
  rows: string[][];
}

export interface SeoSection {
  id: string;
  heading: string;
  /**
   * Paragraphs support inline internal links `[[slug|Anchor Text]]`
   * and external links `[Label](https://...)`.
   */
  paragraphs: string[];
  bullets?: string[];
  table?: TableBlock;
  callout?: {
    title: string;
    body: string;
  };
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface SeoPageItem {
  slug: string;
  /** Exact verbatim keyword from keyword_overview_bulk_grid */
  keyword: string;
  /** Exact keyword as H1 + compelling visitor hook */
  h1: string;
  /** SEO <title> (starts with keyword + hook, concise) */
  metaTitle: string;
  /** 140-160 char meta description */
  metaDescription: string;
  /** Short hook subtitle under the H1 */
  subtitle: string;
  format: ContentFormat;
  toolEngine?: ToolEngineGroup;
  stage: string;
  categoryLabel: string;
  /** Monthly search volume from keyword_overview_bulk_grid */
  volume: number;
  readTime: string;
  keyTakeaways: string[];
  sections: SeoSection[];
  faqs: FaqItem[];
  relatedSlugs: string[];
  externalRefs: ExternalRef[];
  cta: CtaTarget;
}

export function slugifyKeyword(keyword: string): string {
  return keyword
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
