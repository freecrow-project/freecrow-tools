import DocPage from "@/components/DocPage";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/codigo-fuente/",
  "Código fuente abierto de las herramientas | FreeCrow",
  "Consulta el código técnico de FreeCrow y comprueba cómo las herramientas procesan tus archivos localmente sin enviarlos a un servidor.",
  ["código fuente FreeCrow", "herramientas de código abierto", "procesamiento local"],
);

export default function Page() {
  return <DocPage page="source" />;
}
