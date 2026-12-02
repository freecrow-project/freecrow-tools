import DocPage from "@/components/DocPage";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/cookies-y-anuncios/",
  "Cookies, anuncios y consentimiento | FreeCrow",
  "Descubre qué guarda FreeCrow en tu navegador, cómo funcionan los anuncios y cómo gestionar tu consentimiento para publicidad personalizada.",
  ["cookies FreeCrow", "anuncios FreeCrow", "consentimiento publicitario"],
);

export default function Page() {
  return <DocPage page="cookies" />;
}
