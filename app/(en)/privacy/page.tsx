import DocPage from "@/components/DocPage";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/privacy/",
  "Privacy policy | FreeCrow",
  "See what data FreeCrow handles. Audio and video files are processed in your browser and never leave your device.",
  ["FreeCrow privacy", "private files", "in-browser processing"],
  "en",
);

export default function Page() {
  return <DocPage page="privacy" locale="en" />;
}
