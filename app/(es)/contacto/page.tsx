import DocPage from "@/components/DocPage";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/contacto/",
  "Contacto y ayuda | FreeCrow",
  "Contacta con FreeCrow para pedir ayuda, informar de errores, plantear dudas de privacidad o enviar avisos legales.",
  ["contacto FreeCrow", "ayuda FreeCrow", "informar de errores"],
);

export default function Page() {
  return <DocPage page="contact" />;
}
