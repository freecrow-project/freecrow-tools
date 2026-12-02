import ToolShell from "@/components/ToolShell";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/audio-cutter/",
  "Cut audio online for free | FreeCrow",
  "Cut and trim audio online to the exact second. Free, no sign-up and no uploads: everything is processed in your browser.",
  ["cut audio online", "trim MP3", "free audio cutter"],
  "en",
);

export default function Page() {
  return <ToolShell id="audio-cutter" canonicalPath="/audio-cutter/" locale="en" />;
}
