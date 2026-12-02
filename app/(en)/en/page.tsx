import ToolShell from "@/components/ToolShell";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/en/",
  "Free audio to text transcription online | FreeCrow",
  "Transcribe audio and video to text for free with Whisper in your browser. No sign-up, no limits and no file uploads.",
  ["transcribe audio to text free", "video to text", "Whisper online"],
  "en",
);

export default function Page() {
  return <ToolShell id="transcribe" canonicalPath="/en/" locale="en" />;
}
