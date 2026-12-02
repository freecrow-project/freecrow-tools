import ToolShell from "@/components/ToolShell";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/video-a-mp3/",
  "Vídeo a MP3 online sin subir archivos | FreeCrow",
  "Convierte vídeo a MP3 online gratis y extrae su audio sin subir archivos. Sin registro: el proceso se hace en tu navegador.",
  ["vídeo a MP3 online", "extraer audio de vídeo", "convertir vídeo a MP3"],
);

export default function Page() {
  return <ToolShell id="video-to-mp3" canonicalPath="/video-a-mp3/" />;
}
