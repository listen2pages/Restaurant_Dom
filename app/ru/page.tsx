import { languageAlternates } from '@/i18n/routing';
import type { Metadata } from "next";
import B2BLandingClient, { landingFaqs } from "./B2BLandingClient";

const title = "Программа управления рестораном, кафе и баром";
const description =
  "Управляйте рестораном, кафе и баром в одном месте. Анализируйте CSV из POS, контролируйте себестоимость, склад и график. Попробуйте бесплатное онлайн-демо.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/ru", languages: languageAlternates("/ru") },
  openGraph: { images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Restaurant Dom' }], 
    title,
    description,
    url: "/ru",
    locale: "ru_RU",
    type: "website",
    siteName: "Restaurant Dom",
  },
  twitter: { images: ['/opengraph-image'],  card: "summary_large_image", title, description },
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Organization",
                "@id": "https://restaurantdom.com/ru/#organization",
                name: "Restaurant Dom",
                url: "https://restaurantdom.com/ru",
                logo: "https://restaurantdom.com/android-chrome-512x512.png",
              },
              {
                "@type": "SoftwareApplication",
                name: "Restaurant Dom",
                applicationCategory: "BusinessApplication",
                operatingSystem: "Web",
                inLanguage: "ru",
                url: "https://restaurantdom.com/ru",
                description,
                publisher: {
                  "@id": "https://restaurantdom.com/ru/#organization",
                },
                featureList: [
                  "Анализ CSV из POS",
                  "Себестоимость рецептур и маржа",
                  "Склад и история закупок",
                  "График и плановые зарплаты",
                ],
              },
              {
                "@type": "FAQPage",
                mainEntity: landingFaqs.map((f) => ({
                  "@type": "Question",
                  name: f.q,
                  acceptedAnswer: { "@type": "Answer", text: f.a },
                })),
              },
            ],
          }).replace(/</g, "\\u003c"),
        }}
      />
      <B2BLandingClient />
    </>
  );
}
