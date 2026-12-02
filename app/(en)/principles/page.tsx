import PrinciplesPage from "@/components/PrinciplesPage";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/principles/",
  "Privacy and project principles | FreeCrow",
  "Learn FreeCrow's principles: files processed on your device, free tools, public technical code and limits explained clearly.",
  ["in-browser privacy", "local processing", "free software"],
  "en",
);

export default function Page() {
  return <PrinciplesPage locale="en" />;
}
