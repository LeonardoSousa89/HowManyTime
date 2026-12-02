import type { Metadata } from "next";
import copy from "../shared/i18n/seo.json";
import { defaultLocales, type Language } from "../shared/i18n/locale";
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://howmanytime.app";
export function canonicalUrl(language: Language): string {
  const url = new URL('/',siteUrl);
  url.searchParams.set('lang',language);
  return url.href;
}
export function createMetadata(language: Language): Metadata {
  const content = copy[language];
  return {
    metadataBase: new URL(siteUrl),
    icons: { icon: { url: "/logo.png?v=hourglass-1", type: "image/png" } },
    title: content.title,
    description: content.description,
    authors: [{ name: "Leonardo Sousa", url: "https://leonardosousa.dev.br/" }],
    alternates: {
      canonical: canonicalUrl(language),
      languages: {
        ...Object.fromEntries(
          Object.entries(defaultLocales).map(([key, locale]) => [
            locale,
            canonicalUrl(key as Language),
          ]),
        ),
        "x-default": canonicalUrl("en"),
      },
    },
    openGraph: {
      type: "website",
      siteName: "HowManyTime",
      title: content.title,
      description: content.description,
      url: canonicalUrl(language),
      locale: content.ogLocale,
    },
    twitter: {
      card: "summary",
      title: content.title,
      description: content.description,
    },
    robots: { index: true, follow: true },
  };
}

export function createStructuredData(language: Language) {
  const content = copy[language];
  const pageUrl = canonicalUrl(language);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": "https://leonardosousa.dev.br/#person",
        name: "Leonardo Sousa",
        url: "https://leonardosousa.dev.br/",
        email: "contato@leonardodousa.dev.br",
        telephone: "+55-71-99618-7965",
        sameAs: [
          "https://www.linkedin.com/in/leonardo-dos-santos-sousa-238651173/",
          "https://github.com/LeonardoSousa89",
        ],
      },
      {
        "@type": "WebSite",
        "@id": siteUrl + "/#website",
        url: siteUrl,
        name: "HowManyTime",
        inLanguage: Object.values(copy).map((item) => item.language),
        publisher: { "@id": "https://leonardosousa.dev.br/#person" },
      },
      {
        "@type": "WebApplication",
        "@id": siteUrl + "/#application",
        name: "HowManyTime",
        url: pageUrl,
        description: content.description,
        applicationCategory: "FinanceApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        inLanguage: content.language,
        keywords: content.topics.join(", "),
        creator: { "@id": "https://leonardosousa.dev.br/#person" },
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      {
        "@type": "WebPage",
        "@id": pageUrl + "#webpage",
        url: pageUrl,
        name: content.title,
        description: content.description,
        inLanguage: content.language,
        isPartOf: { "@id": siteUrl + "/#website" },
        mainEntity: { "@id": siteUrl + "/#application" },
        about: content.topics.map((name) => ({ "@type": "Thing", name })),
      },
    ],
  };
}
