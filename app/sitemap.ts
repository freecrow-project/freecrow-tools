import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { PAGE_KEYS, ROUTES } from "@/lib/locale";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGE_KEYS.flatMap((key) => {
    const { es, en } = ROUTES[key];
    const languages = { es: `${SITE_URL}${es}`, en: `${SITE_URL}${en}`, "x-default": `${SITE_URL}${es}` };
    return [es, en].map((route) => ({ url: `${SITE_URL}${route}`, alternates: { languages } }));
  });
}
