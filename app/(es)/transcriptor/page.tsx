import ToolShell from "@/components/ToolShell";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/transcriptor/",
  "Transcriptor de audio y vídeo gratis | FreeCrow",
  "Convierte audio o vídeo a texto con marcas de tiempo. Transcriptor gratis, sin registro y sin subir archivos: todo se procesa en tu navegador.",
  ["transcriptor de audio", "audio a texto", "vídeo a texto"],
);

export default function Page() {
  return <ToolShell id="transcribe" canonicalPath="/transcriptor/" />;
}
