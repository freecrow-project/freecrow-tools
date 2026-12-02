import DocPage from "@/components/DocPage";
import { faqPageJsonLd, jsonLd, routeMetadata } from "@/lib/seo";
import { visibleFaqItems } from "@/lib/docs";

export const metadata = routeMetadata(
  "/preguntas-frecuentes/",
  "Preguntas frecuentes sobre FreeCrow",
  "Respuestas sobre privacidad, límites, formatos, idiomas y funcionamiento de las herramientas gratis de audio y vídeo de FreeCrow.",
  ["preguntas frecuentes FreeCrow", "formatos de audio y vídeo", "privacidad de archivos"],
);

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqPageJsonLd(visibleFaqItems())) }} />
      <DocPage page="faq" />
    </>
  );
}
