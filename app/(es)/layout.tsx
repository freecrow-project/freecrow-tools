import type { Metadata } from "next";
import { jsonLd, SITE_URL } from "@/lib/seo";
import GlobalZoom from "@/components/GlobalZoom";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Herramientas gratis de audio y vídeo | FreeCrow",
  description: "Herramientas gratis de audio, vídeo y texto que procesan tus archivos en el navegador, sin registro, subidas ni límites.",
  icons: { icon: "/art/crow-bolita-favicon.svg" },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "FreeCrow",
  url: SITE_URL,
  inLanguage: "es",
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "FreeCrow",
  url: SITE_URL,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(websiteJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(organizationJsonLd) }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;700&display=swap"
        />
      </head>
      <body><GlobalZoom />{children}</body>
    </html>
  );
}
