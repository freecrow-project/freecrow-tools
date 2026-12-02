import ToolsIndex from "@/components/ToolsIndex";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/herramientas/",
  "Herramientas de audio y vídeo gratis | FreeCrow",
  "Transcribe, genera subtítulos, convierte, corta y comprime audio o vídeo gratis. Sin registro y con procesamiento privado en tu navegador.",
  ["herramientas de audio gratis", "herramientas de vídeo online", "convertir archivos online"],
);

export default function Page() {
  return <ToolsIndex />;
}
