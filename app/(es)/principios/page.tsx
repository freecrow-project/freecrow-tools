import PrinciplesPage from "@/components/PrinciplesPage";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/principios/",
  "Privacidad y principios del proyecto | FreeCrow",
  "Conoce los principios de FreeCrow: archivos procesados en tu equipo, herramientas gratis, código técnico público y límites explicados con claridad.",
  ["privacidad en el navegador", "procesamiento local", "software libre"],
);

export default function Page() {
  return <PrinciplesPage />;
}
