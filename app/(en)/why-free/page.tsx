import DocPage from "@/components/DocPage";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/why-free/",
  "Why FreeCrow is free and unlimited",
  "FreeCrow has no paid plan, trials or watermarks. Your browser processes the files and ads pay for hosting.",
  ["free tools with no limits", "no paid plan", "in-browser processing"],
  "en",
);

export default function Page() {
  return <DocPage page="why-free" locale="en" />;
}
