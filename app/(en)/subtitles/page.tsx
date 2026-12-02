import ToolShell from "@/components/ToolShell";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/subtitles/",
  "Generate SRT and VTT subtitles for free | FreeCrow",
  "Generate automatic subtitles for videos and download SRT or VTT files. Free, no sign-up and without uploading the video.",
  ["generate subtitles", "SRT subtitles", "VTT subtitles"],
  "en",
);

export default function Page() {
  return <ToolShell id="subtitles" canonicalPath="/subtitles/" locale="en" />;
}
