import DocPage from "@/components/DocPage";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/about/",
  "Who is behind FreeCrow",
  "Meet FreeCrow, an independent project of free tools to process audio, video and text privately in your browser.",
  ["about FreeCrow", "private tools", "independent project"],
  "en",
);

export default function Page() {
  return <DocPage page="about" locale="en" />;
}
