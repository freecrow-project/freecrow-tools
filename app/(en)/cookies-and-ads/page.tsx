import DocPage from "@/components/DocPage";
import { routeMetadata } from "@/lib/seo";

export const metadata = routeMetadata(
  "/cookies-and-ads/",
  "Cookies, ads and consent | FreeCrow",
  "Find out what FreeCrow stores in your browser, how ads work and how to manage your consent to personalized advertising.",
  ["FreeCrow cookies", "FreeCrow ads", "advertising consent"],
  "en",
);

export default function Page() {
  return <DocPage page="cookies" locale="en" />;
}
