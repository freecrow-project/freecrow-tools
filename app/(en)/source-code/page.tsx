import DocPage from "@/components/DocPage";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/source-code/",
  "Open source code of the tools | FreeCrow",
  "Browse FreeCrow's technical code and check how the tools process your files locally without sending them to a server.",
  ["FreeCrow source code", "open source tools", "local processing"],
  "en",
);

export default function Page() {
  return <DocPage page="source" locale="en" />;
}
