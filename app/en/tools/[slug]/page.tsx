import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ALL_SEO_PAGES, getRelatedPages, getSeoPageBySlug } from '@/utils/seo/catalog';
import { buildGuideImageAlt, getGuideImageMeta } from '@/utils/seo/guide-images';
import type { SeoPageItem } from '@/utils/seo/types';
import { BASE_URL } from '@/i18n/routing';
import SeoPageLayout from '@/components/tools/SeoPageLayout';

export const dynamicParams = false;

function resolveGuideImages(item: SeoPageItem) {
  return item.sections
    .map(sec => {
      if (!sec.image) return null;
      const meta = getGuideImageMeta(sec.image.filename);
      if (!meta) return null;
      return {
        ...meta,
        alt: buildGuideImageAlt(item.h1, sec.heading),
        caption: sec.image.caption,
      };
    })
    .filter((img): img is NonNullable<typeof img> => Boolean(img));
}

export function generateStaticParams() {
  return ALL_SEO_PAGES.map(item => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = getSeoPageBySlug(slug);
  if (!item) return {};

  const canonicalPath = `/tools/${item.slug}`;
  const images = resolveGuideImages(item);

  return {
    title: item.metaTitle,
    description: item.metaDescription,
    keywords: [item.keyword, item.categoryLabel, 'restaurant owner tools', 'Restaurant Dom'],
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: item.metaTitle,
      description: item.metaDescription,
      url: canonicalPath,
      type: item.format === 'guide' ? 'article' : 'website',
      siteName: 'Restaurant Dom',
      ...(images.length > 0
        ? {
            images: [
              {
                url: images[0].url,
                width: images[0].width,
                height: images[0].height,
                alt: item.h1,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: item.metaTitle,
      description: item.metaDescription,
      ...(images.length > 0 ? { images: [images[0].url] } : {}),
    },
  };
}

export default async function ToolOrGuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = getSeoPageBySlug(slug);
  if (!item) notFound();

  const related = getRelatedPages(item, 6);
  const pageUrl = `${BASE_URL}/tools/${item.slug}`;
  const images = resolveGuideImages(item);

  const primarySchema =
    item.format === 'tool'
      ? {
          '@type': 'WebApplication',
          '@id': `${pageUrl}#app`,
          name: item.h1,
          description: item.metaDescription,
          url: pageUrl,
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'Any',
          browserRequirements: 'Requires JavaScript',
          inLanguage: 'en',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
          publisher: {
            '@type': 'Organization',
            '@id': `${BASE_URL}/#organization`,
            name: 'Restaurant Dom',
            url: BASE_URL,
          },
        }
      : {
          '@type': 'Article',
          '@id': `${pageUrl}#article`,
          headline: item.h1,
          description: item.metaDescription,
          url: pageUrl,
          inLanguage: 'en',
          datePublished: '2026-12-24',
          dateModified: '2026-12-30',
          mainEntityOfPage: pageUrl,
          ...(images.length > 0
            ? {
                image: images.map(img => ({
                  '@type': 'ImageObject',
                  url: img.url,
                  width: img.width,
                  height: img.height,
                  caption: img.caption,
                })),
              }
            : {}),
          author: {
            '@type': 'Organization',
            name: 'Restaurant Dom Editorial Team',
            url: BASE_URL,
          },
          publisher: {
            '@type': 'Organization',
            '@id': `${BASE_URL}/#organization`,
            name: 'Restaurant Dom',
            url: BASE_URL,
          },
        };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      primarySchema,
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
          { '@type': 'ListItem', position: 2, name: 'Tools', item: `${BASE_URL}/tools` },
          { '@type': 'ListItem', position: 3, name: item.keyword, item: pageUrl },
        ],
      },
      ...(item.faqs.length > 0
        ? [
            {
              '@type': 'FAQPage',
              mainEntity: item.faqs.map(f => ({
                '@type': 'Question',
                name: f.question,
                acceptedAnswer: { '@type': 'Answer', text: f.answer },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <SeoPageLayout item={item} related={related} />
    </>
  );
}
