import ToolShell from "@/components/ToolShell";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/subtitulos/",
  "Generar subtítulos SRT y VTT gratis | FreeCrow",
  "Genera subtítulos automáticos para vídeos y descarga archivos SRT o VTT. Gratis, sin registro y sin subir el vídeo.",
  ["generar subtítulos", "subtítulos SRT", "subtítulos VTT"],
);

export default function Page() {
  return <ToolShell id="subtitles" canonicalPath="/subtitulos/" />;
}
