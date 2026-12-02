import DocPage from "@/components/DocPage";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/por-que-es-gratis/",
  "Por qué FreeCrow es gratis y sin límites",
  "FreeCrow no tiene plan de pago, pruebas ni marca de agua. Tu navegador procesa los archivos y los anuncios financian el alojamiento.",
  ["herramientas gratis sin límites", "sin plan de pago", "procesamiento en navegador"],
);

export default function Page() {
  return <DocPage page="why-free" />;
}
