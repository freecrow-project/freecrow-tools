import ToolShell from "@/components/ToolShell";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/conversor-de-audio/",
  "Conversor de audio online gratis | FreeCrow",
  "Convierte audio entre MP3, WAV, M4A, FLAC y OGG gratis. Sin registro ni subidas: tus archivos se procesan en el navegador.",
  ["conversor de audio online", "convertir audio a MP3", "WAV a MP3"],
);

export default function Page() {
  return <ToolShell id="audio-converter" canonicalPath="/conversor-de-audio/" />;
}
