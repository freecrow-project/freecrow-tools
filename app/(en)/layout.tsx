import type { Metadata } from "next";
import { jsonLd, SITE_URL } from "@/lib/seo";
import GlobalZoom from "@/components/GlobalZoom";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Free audio and video tools | FreeCrow",
  description: "Free audio, video and text tools that process your files in your browser, with no sign-up, uploads or limits.",
  icons: { icon: "/art/crow-bolita-favicon.svg" },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "FreeCrow",
  url: SITE_URL,
  inLanguage: "en",
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "FreeCrow",
  url: SITE_URL,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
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
