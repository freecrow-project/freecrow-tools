import DocPage from "@/components/DocPage";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/terms/",
  "Terms of use | FreeCrow",
  "Read the terms of use of FreeCrow's free tools, responsibilities for your files and the limitations of the service.",
  ["FreeCrow terms of use", "service conditions", "tool usage"],
  "en",
);

export default function Page() {
  return <DocPage page="terms" locale="en" />;
}
