import DocPage from "@/components/DocPage";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/privacidad/",
  "Política de privacidad | FreeCrow",
  "Consulta qué datos trata FreeCrow. Los archivos de audio y vídeo se procesan en tu navegador y no salen de tu equipo.",
  ["privacidad FreeCrow", "archivos privados", "procesamiento en navegador"],
);

export default function Page() {
  return <DocPage page="privacy" />;
}
