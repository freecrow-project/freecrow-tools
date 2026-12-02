import DocPage from "@/components/DocPage";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/terminos-de-uso/",
  "Términos de uso | FreeCrow",
  "Consulta las condiciones de uso de las herramientas gratuitas de FreeCrow, las responsabilidades sobre tus archivos y las limitaciones del servicio.",
  ["términos de uso FreeCrow", "condiciones del servicio", "uso de herramientas"],
);

export default function Page() {
  return <DocPage page="terms" />;
}
