import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Inter, Cormorant_Garamond, Fredoka, Plus_Jakarta_Sans } from 'next/font/google';
import { BASE_URL, type Locale } from '@/i18n/routing';
import '@/app/en/globals.css';
import '@/app/localization.css';

const inter = Inter({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  variable: '--font-sans',
  display: 'swap',
});
const cormorant = Cormorant_Garamond({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  weight: ['600', '700'],
  variable: '--font-serif',
  display: 'swap',
});
const fredoka = Fredoka({
  subsets: ['latin', 'latin-ext'],
  weight: ['600', '700'],
  variable: '--font-display',
  display: 'swap',
});
const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const titles: Record<Locale, string> = {
  en: 'Restaurant management software',
  pl: 'Oprogramowanie dla Gastronomii',
  ru: 'Программа для управления рестораном',
};

const descriptions: Record<Locale, string> = {
  en: 'Manage your restaurant, café and bar in one place. POS analysis, recipe costs, inventory, staff schedules and pay.',
  pl: 'Zarządzaj restauracją, kawiarnią i barem w jednym miejscu. Analiza POS, koszty receptur, magazyn oraz grafik i wynagrodzenia personelu.',
  ru: 'Управляйте рестораном, кафе и баром в одном месте. Анализ POS, себестоимость рецептур, склад, график и зарплаты персонала.',
};

const ogLocales: Record<Locale, string> = {
  en: 'en_GB',
  pl: 'pl_PL',
  ru: 'ru_RU',
};

export function buildLocaleMetadata(locale: Locale): Metadata {
  const ogLocale = ogLocales[locale];
  return {
    metadataBase: new URL(BASE_URL),
    title: {
      default: `Restaurant Dom — ${titles[locale]}`,
      template: '%s — Restaurant Dom',
    },
    description: descriptions[locale],
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: 'any' },
        { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
        { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      ],
      apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    },
    openGraph: {
      siteName: 'Restaurant Dom',
      type: 'website',
      locale: ogLocale,
      alternateLocale: ['en_GB', 'pl_PL', 'ru_RU'].filter(l => l !== ogLocale),
      images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Restaurant Dom' }],
    },
    twitter: {
      card: 'summary_large_image',
      images: ['/opengraph-image'],
    },
    appleWebApp: {
      title: 'Restaurant Dom',
      statusBarStyle: 'default',
    },
  };
}

export function RootHtmlShell({
  locale,
  nav,
  children,
}: {
  locale: Locale;
  nav?: ReactNode;
  children: ReactNode;
}) {
  return (
    <html
      lang={locale}
      className={`${inter.variable} ${cormorant.variable} ${fredoka.variable} ${jakarta.variable}`}
    >
      <body
        className="font-sans bg-brand-beige text-brand-brown antialiased pb-24 lg:pb-0"
        suppressHydrationWarning
      >
        {nav}
        {children}
      </body>
    </html>
  );
}
