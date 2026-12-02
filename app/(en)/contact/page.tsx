import DocPage from "@/components/DocPage";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/contact/",
  "Contact and help | FreeCrow",
  "Contact FreeCrow to ask for help, report bugs, raise privacy questions or send legal notices.",
  ["contact FreeCrow", "FreeCrow help", "report a bug"],
  "en",
);

export default function Page() {
  return <DocPage page="contact" locale="en" />;
}
