import type { MetadataRoute } from 'next';
import { BASE_URL, locales, localizedPath, languageAlternates } from '@/i18n/routing';
import { ALL_SEO_PAGES } from '@/utils/seo/catalog';
import { getGuideImageMeta } from '@/utils/seo/guide-images';

export default function sitemap(): MetadataRoute.Sitemap {
  const localizedRoutes = [
    '/',
    '/pricing',
    '/demo',
    '/demo-live',
    '/terms',
    '/privacy-policy',
    '/demo/panel',
    '/demo/kitchen',
    '/demo/staff',
    '/demo/inventory',
  ];

  const localizedEntries: MetadataRoute.Sitemap = [...new Set(localizedRoutes)].flatMap(route =>
    locales.map(locale => ({
      url: BASE_URL + localizedPath(route, locale),
      changeFrequency: route === '/' ? ('daily' as const) : ('monthly' as const),
      priority: route === '/' ? 1 : 0.7,
      alternates: { languages: languageAlternates(route) },
    })),
  );

  const toolsHubEntry: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/tools`,
      lastModified: new Date('2026-12-30'),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
  ];

  const seoEntries: MetadataRoute.Sitemap = ALL_SEO_PAGES.map(item => {
    const images = item.sections
      .map(sec => (sec.image ? getGuideImageMeta(sec.image.filename)?.url : null))
      .filter((u): u is string => Boolean(u));

    return {
      url: `${BASE_URL}/tools/${item.slug}`,
      lastModified: new Date('2026-12-30'),
      changeFrequency: 'monthly' as const,
      priority: item.format === 'tool' ? 0.85 : 0.75,
      ...(images.length > 0 ? { images } : {}),
    };
  });

  return [...localizedEntries, ...toolsHubEntry, ...seoEntries];
}
