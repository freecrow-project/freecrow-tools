import ToolShell from "@/components/ToolShell";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/",
  "Transcribir audio a texto gratis online | FreeCrow",
  "Transcribe audio y vídeo a texto gratis con Whisper en tu navegador. Sin registro, sin límites y sin subir tus archivos.",
  ["transcribir audio a texto gratis", "transcribir vídeo a texto", "Whisper online"],
);

export default function Home() {
  return <ToolShell id="transcribe" canonicalPath="/" />;
}
