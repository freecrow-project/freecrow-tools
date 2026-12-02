import ToolShell from "@/components/ToolShell";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/video-compressor/",
  "Compress video online, free and private | FreeCrow",
  "Compress videos online to reduce their size. Free, no sign-up and no uploads: the video is processed in your browser.",
  ["compress video online", "reduce video size", "free video compressor"],
  "en",
);

export default function Page() {
  return <ToolShell id="video-compressor" canonicalPath="/video-compressor/" locale="en" />;
}
