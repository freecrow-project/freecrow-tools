import DocPage from "@/components/DocPage";
import { faqPageJsonLd, jsonLd, routeMetadata } from "@/lib/seo";
import { visibleFaqItems } from "@/lib/docs";

export const metadata = routeMetadata(
  "/faq/",
  "Frequently asked questions about FreeCrow",
  "Answers about privacy, limits, formats, languages and how FreeCrow's free audio and video tools work.",
  ["FreeCrow FAQ", "audio and video formats", "file privacy"],
  "en",
);

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqPageJsonLd(visibleFaqItems("en"), "en")) }} />
      <DocPage page="faq" locale="en" />
    </>
  );
}
