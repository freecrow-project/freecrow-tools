import ToolShell from "@/components/ToolShell";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/compresor-de-video/",
  "Comprimir vídeo online gratis y privado | FreeCrow",
  "Comprime vídeos online para reducir su tamaño. Gratis, sin registro y sin subir archivos: el vídeo se procesa en tu navegador.",
  ["comprimir vídeo online", "reducir tamaño de vídeo", "compresor de vídeo gratis"],
);

export default function Page() {
  return <ToolShell id="video-compressor" canonicalPath="/compresor-de-video/" />;
}
