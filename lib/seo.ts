import type { Metadata } from "next";
import type { Locale } from "./i18n";
import { PAGE_KEYS, ROUTES, type PageKey } from "./locale";
import { toolNav, type ToolId } from "./tools";

export const SITE_URL = "https://freecrow.com";
const OG_IMAGE = "/og.png";

export function routeMetadata(
  path: string,
  title: string,
  description: string,
  keywords: string[],
  locale: Locale = "es",
): Metadata {
  const page = PAGE_KEYS.find((key) => ROUTES[key][locale] === path) ?? "home";
  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: ROUTES[page][locale],
      languages: { es: ROUTES[page].es, en: ROUTES[page].en, "x-default": ROUTES[page].es },
    },
    openGraph: {
      type: "website",
      locale: locale === "en" ? "en_US" : "es_ES",
      alternateLocale: [locale === "en" ? "es_ES" : "en_US"],
      siteName: "FreeCrow",
      url: path,
      title,
      description,
      images: [{ url: OG_IMAGE, alt: "FreeCrow" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE],
    },
  };
}

export function jsonLd(value: object): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function softwareApplicationJsonLd(id: ToolId, path: string, locale: Locale = "es"): object {
  const tool = toolNav(id, locale);
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name,
    description: tool.desc,
    url: new URL(path, SITE_URL).href,
    applicationCategory: "MultimediaApplication",
    applicationSubCategory: "WebApplication",
    inLanguage: locale,
    operatingSystem: locale === "en" ? "Any system with a modern browser" : "Cualquier sistema con un navegador moderno",
    browserRequirements: locale === "en" ? "JavaScript and WebAssembly" : "JavaScript y WebAssembly",
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
  };
}

export function faqPageJsonLd(items: [string, string][], locale: Locale = "es"): object {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: locale,
    mainEntity: items.map(([name, text]) => ({
      "@type": "Question",
      name,
      acceptedAnswer: { "@type": "Answer", text },
    })),
  };
}
