import type { Locale } from "./i18n";
import type { ToolId } from "./tools";

export const ROUTES = {
  home: { es: "/", en: "/en/" },
  transcriber: { es: "/transcriptor/", en: "/transcriber/" },
  subtitles: { es: "/subtitulos/", en: "/subtitles/" },
  "video-to-mp3": { es: "/video-a-mp3/", en: "/video-to-mp3/" },
  "audio-converter": { es: "/conversor-de-audio/", en: "/audio-converter/" },
  "video-compressor": { es: "/compresor-de-video/", en: "/video-compressor/" },
  "audio-cutter": { es: "/cortar-audio/", en: "/audio-cutter/" },
  tools: { es: "/herramientas/", en: "/tools/" },
  principles: { es: "/principios/", en: "/principles/" },
  faq: { es: "/preguntas-frecuentes/", en: "/faq/" },
  "why-free": { es: "/por-que-es-gratis/", en: "/why-free/" },
  about: { es: "/quienes-somos/", en: "/about/" },
  source: { es: "/codigo-fuente/", en: "/source-code/" },
  contact: { es: "/contacto/", en: "/contact/" },
  privacy: { es: "/privacidad/", en: "/privacy/" },
  cookies: { es: "/cookies-y-anuncios/", en: "/cookies-and-ads/" },
  terms: { es: "/terminos-de-uso/", en: "/terms/" },
  legal: { es: "/aviso-legal/", en: "/legal-notice/" },
} as const;

export type PageKey = keyof typeof ROUTES;
export const PAGE_KEYS = Object.keys(ROUTES) as PageKey[];

export function routeFor(page: PageKey, locale: Locale): string {
  return ROUTES[page][locale];
}

const normalize = (pathname: string) => pathname === "/" ? "/" : `${pathname.replace(/\/+$/, "")}/`;

export function alternateOf(pathname: string): string {
  const path = normalize(pathname);
  for (const page of PAGE_KEYS) {
    if (ROUTES[page].es === path) return ROUTES[page].en;
    if (ROUTES[page].en === path) return ROUTES[page].es;
  }
  return localeOf(path) === "en" ? "/" : "/en/";
}

export function localeOf(pathname: string): Locale {
  const path = normalize(pathname);
  return PAGE_KEYS.some((page) => ROUTES[page].en === path) ? "en" : "es";
}

const TOOL_PAGES: Record<ToolId, PageKey> = {
  transcribe: "transcriber",
  subtitles: "subtitles",
  "video-to-mp3": "video-to-mp3",
  "audio-converter": "audio-converter",
  "audio-cutter": "audio-cutter",
  "video-compressor": "video-compressor",
};

export const routeForTool = (id: ToolId, locale: Locale) => routeFor(TOOL_PAGES[id], locale);
