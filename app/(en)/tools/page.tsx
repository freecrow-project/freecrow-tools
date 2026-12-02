import ToolsIndex from "@/components/ToolsIndex";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/tools/",
  "Free audio and video tools | FreeCrow",
  "Transcribe, generate subtitles, convert, cut and compress audio or video for free. No sign-up and private processing in your browser.",
  ["free audio tools", "online video tools", "convert files online"],
  "en",
);

export default function Page() {
  return <ToolsIndex locale="en" />;
}
