import DocPage from "@/components/DocPage";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/quienes-somos/",
  "Quién está detrás de FreeCrow",
  "Conoce FreeCrow, un proyecto independiente de herramientas gratuitas para procesar audio, vídeo y texto de forma privada en tu navegador.",
  ["sobre FreeCrow", "herramientas privadas", "proyecto independiente"],
);

export default function Page() {
  return <DocPage page="about" />;
}
