import DocPage from "@/components/DocPage";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/aviso-legal/",
  "Aviso legal | FreeCrow",
  "Consulta los datos del titular, el objeto del sitio y la información sobre propiedad intelectual y condiciones aplicables a FreeCrow.",
  ["aviso legal FreeCrow", "titular del sitio", "propiedad intelectual"],
);

export default function Page() {
  return <DocPage page="legal" />;
}
