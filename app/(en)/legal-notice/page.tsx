import DocPage from "@/components/DocPage";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/legal-notice/",
  "Legal notice | FreeCrow",
  "See the site owner's details, the purpose of the site and the information on intellectual property and conditions that apply to FreeCrow.",
  ["FreeCrow legal notice", "site owner", "intellectual property"],
  "en",
);

export default function Page() {
  return <DocPage page="legal" locale="en" />;
}
