import ToolShell from "@/components/ToolShell";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/cortar-audio/",
  "Cortar audio online gratis | FreeCrow",
  "Corta y recorta audio online al segundo exacto. Gratis, sin registro y sin subir archivos: todo se procesa en tu navegador.",
  ["cortar audio online", "recortar MP3", "cortador de audio gratis"],
);

export default function Page() {
  return <ToolShell id="audio-cutter" canonicalPath="/cortar-audio/" />;
}
