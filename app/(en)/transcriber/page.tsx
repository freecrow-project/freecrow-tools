import ToolShell from "@/components/ToolShell";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/transcriber/",
  "Free audio and video transcriber | FreeCrow",
  "Turn audio or video into text with timestamps. A free transcriber with no sign-up and no uploads: everything is processed in your browser.",
  ["audio transcriber", "audio to text", "video to text"],
  "en",
);

export default function Page() {
  return <ToolShell id="transcribe" canonicalPath="/transcriber/" locale="en" />;
}
