import ToolShell from "@/components/ToolShell";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/video-to-mp3/",
  "Video to MP3 online without uploading files | FreeCrow",
  "Convert video to MP3 online for free and extract its audio without uploading files. No sign-up: it all happens in your browser.",
  ["video to MP3 online", "extract audio from video", "convert video to MP3"],
  "en",
);

export default function Page() {
  return <ToolShell id="video-to-mp3" canonicalPath="/video-to-mp3/" locale="en" />;
}
