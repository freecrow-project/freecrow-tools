import ToolShell from "@/components/ToolShell";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/audio-converter/",
  "Free online audio converter | FreeCrow",
  "Convert audio between MP3, WAV, M4A, FLAC and OGG for free. No sign-up or uploads: your files are processed in the browser.",
  ["online audio converter", "convert audio to MP3", "WAV to MP3"],
  "en",
);

export default function Page() {
  return <ToolShell id="audio-converter" canonicalPath="/audio-converter/" locale="en" />;
}
