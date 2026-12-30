import { languageAlternates } from '@/i18n/routing';
import type { Metadata } from "next";
import B2BLandingClient, { landingFaqs } from "./B2BLandingClient";

const title = "Program do zarządzania restauracją, kawiarnią i barem";
const description =
  "Zarządzaj restauracją, kawiarnią i barem w jednym miejscu. Analizuj CSV z POS, kontroluj koszty dań, magazyn i grafik personelu. Sprawdź bezpłatne demo online.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/pl", languages: languageAlternates("/pl") },
  openGraph: { images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Restaurant Dom' }], 
    title,
    description,
    url: "/pl",
    locale: "pl_PL",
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
                "@id": "https://restaurantdom.com/pl/#organization",
                name: "Restaurant Dom",
                url: "https://restaurantdom.com/pl",
                logo: "https://restaurantdom.com/android-chrome-512x512.png",
              },
              {
                "@type": "SoftwareApplication",
                name: "Restaurant Dom",
                applicationCategory: "BusinessApplication",
                operatingSystem: "Web",
                inLanguage: "pl",
                url: "https://restaurantdom.com/pl",
                description,
                publisher: {
                  "@id": "https://restaurantdom.com/pl/#organization",
                },
                featureList: [
                  "Analiza plików CSV z POS",
                  "Koszty receptur i marże",
                  "Magazyn i historia zakupów",
                  "Grafik i planowane wynagrodzenia",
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
