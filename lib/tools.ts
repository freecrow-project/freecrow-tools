import type { Locale } from "./i18n";
import { audioArgs, compressArgs, mp3Args, outputName, trimArgs, trimExt, type AudioFormat, type FfmpegErrorCode, type TrimFormat } from "./ffmpegArgs";
import { clockDec, dec, formatSizeEs, minSec } from "./media";
import type { ExportFormat, Segment } from "./exporters";

export type CrowStyle = "listillo" | "pillo" | "bolita";
export type ToolStatus = "live" | "soon";

export interface Tool {
  slug: string;
  href: string;
  status: ToolStatus;
  crow: CrowStyle;
  pose: string;
  name: Record<Locale, string>;
  blurb: Record<Locale, string>;
  desc: Record<Locale, string>;
  hint?: Record<Locale, string>;
  glyph: "text" | "cc" | "audio" | "swap" | "scissors" | "compress";
  tone: "primary" | "success" | "sp2";
}

export const TOOLS: Tool[] = [
  {
    slug: "transcribe",
    href: "/",
    status: "live",
    crow: "listillo",
    pose: "transcribe-hero",
    name: { en: "Transcriber", es: "Transcriptor" },
    blurb: { en: "Video & audio to text", es: "Vídeo y audio a texto" },
    desc: { en: "Audio and video to text, with timestamps and speakers.", es: "Audio y vídeo a texto, con marcas de tiempo y hablantes." },
    glyph: "text",
    tone: "primary",
  },
  {
    slug: "subtitles",
    href: "/subtitles",
    status: "live",
    crow: "listillo",
    pose: "subtitles",
    name: { en: "Subtitles", es: "Subtítulos" },
    blurb: { en: "SRT and VTT for any video", es: "SRT y VTT para cualquier vídeo" },
    desc: { en: "SRT and VTT subtitles for any video.", es: "Subtítulos SRT y VTT\npara cualquier vídeo." },
    glyph: "cc",
    tone: "sp2",
  },
  {
    slug: "video-to-mp3",
    href: "/video-to-mp3",
    status: "live",
    crow: "bolita",
    pose: "video-to-mp3",
    name: { en: "Video to MP3", es: "Vídeo a MP3" },
    blurb: { en: "Extract the audio track", es: "Extrae la pista de audio" },
    desc: { en: "Pull the audio out of a video in seconds.", es: "Saca el audio de un vídeo en segundos." },
    glyph: "audio",
    tone: "success",
    hint: { en: "Meanwhile, the Transcriber already accepts video and reads just its audio.", es: "Mientras tanto, el Transcriptor ya acepta vídeo y lee solo su audio." },
  },
  {
    slug: "audio-converter",
    href: "/audio-converter",
    status: "live",
    crow: "bolita",
    pose: "audio-converter",
    name: { en: "Audio converter", es: "Conversor de audio" },
    blurb: { en: "WAV, MP3, M4A, FLAC, OGG", es: "WAV, MP3, M4A, FLAC, OGG" },
    desc: { en: "MP3, WAV, M4A and OGG, in any direction.", es: "MP3, WAV, M4A y OGG, en cualquier sentido." },
    glyph: "swap",
    tone: "primary",
  },
  {
    slug: "audio-cutter",
    href: "/audio-cutter",
    status: "live",
    crow: "pillo",
    pose: "audio-cutter",
    name: { en: "Audio cutter", es: "Cortador de audio" },
    blurb: { en: "Trim audio clips", es: "Recorta clips de audio" },
    desc: { en: "Trim any audio or video to the part you need.", es: "Recorta cualquier audio o vídeo a la parte que necesitas." },
    glyph: "scissors",
    tone: "sp2",
  },
  {
    slug: "video-compressor",
    href: "/video-compressor",
    status: "live",
    crow: "pillo",
    pose: "video-compressor",
    name: { en: "Video compressor", es: "Compresor de vídeo" },
    blurb: { en: "Shrink files, keep quality", es: "Reduce el peso sin perder calidad" },
    desc: { en: "Smaller files, the same picture.", es: "Menos peso, la misma imagen." },
    glyph: "compress",
    tone: "success",
  },
];

export const getTool = (slug: string) => TOOLS.find((t) => t.slug === slug);
export const liveTools = () => TOOLS.filter((t) => t.status === "live");

export function crowSrc(style: CrowStyle, pose?: string): string {
  return pose && POSES.has(pose) ? `/cuervo/cuervo-${pose}.svg` : `/cuervo-${style}.svg`;
}

const POSES = new Set<string>([
  "transcribe-hero",
  "subtitles",
  "listo-ok",
  "pillo-carga",
  "pillo-procesa",
  "audio-cutter",
  "video-compressor",
  "video-to-mp3",
  "audio-converter",
  "bolita-favicon",
]);

export type ToolId = "transcribe" | "subtitles" | "video-to-mp3" | "audio-converter" | "audio-cutter" | "video-compressor";

export interface ToolNav {
  route: string;
  name: string;
  desc: string;
  pop: number;
  rel: ToolId[];
}

export const TOOL_IDS: ToolId[] = ["transcribe", "subtitles", "video-to-mp3", "audio-converter", "audio-cutter", "video-compressor"];

export const TOOL_NAV: Record<ToolId, ToolNav> = {
  transcribe: { route: "/transcriptor/", name: "Transcriptor", desc: "De vídeo o audio a texto, con marcas de tiempo.", pop: 98, rel: ["subtitles", "video-to-mp3", "audio-cutter"] },
  subtitles: { route: "/subtitulos/", name: "Subtítulos", desc: "Subtitula un vídeo y exporta SRT o VTT.", pop: 76, rel: ["transcribe", "video-compressor", "video-to-mp3"] },
  "video-to-mp3": { route: "/video-a-mp3/", name: "Vídeo a MP3", desc: "Extrae el audio de cualquier vídeo.", pop: 90, rel: ["audio-converter", "audio-cutter", "transcribe"] },
  "audio-converter": { route: "/conversor-de-audio/", name: "Conversor de audio", desc: "WAV, MP3, M4A, FLAC, OGG: de uno a otro.", pop: 80, rel: ["audio-cutter", "video-to-mp3", "transcribe"] },
  "audio-cutter": { route: "/cortar-audio/", name: "Cortar audio", desc: "Recorta un clip al segundo exacto.", pop: 70, rel: ["audio-converter", "video-to-mp3", "transcribe"] },
  "video-compressor": { route: "/compresor-de-video/", name: "Compresor de vídeo", desc: "Aligera vídeos pesados para enviarlos.", pop: 84, rel: ["video-to-mp3", "subtitles", "audio-converter"] },
};

const TOOL_NAV_EN: Record<ToolId, Pick<ToolNav, "name" | "desc">> = {
  transcribe: { name: "Transcriber", desc: "Turn video or audio into timestamped text." },
  subtitles: { name: "Subtitles", desc: "Create subtitles and export SRT or VTT." },
  "video-to-mp3": { name: "Video to MP3", desc: "Extract the audio from any video." },
  "audio-converter": { name: "Audio converter", desc: "Convert WAV, MP3, M4A, FLAC and OGG." },
  "audio-cutter": { name: "Audio cutter", desc: "Trim a clip to the exact second." },
  "video-compressor": { name: "Video compressor", desc: "Make large videos easier to share." },
};

export function toolNav(id: ToolId, locale: Locale): ToolNav {
  const item = TOOL_NAV[id];
  return locale === "es" ? item : { ...item, ...TOOL_NAV_EN[id] };
}

export const SITE = { home: "/", all: "/herramientas/", principles: "/principios/", faq: "/preguntas-frecuentes/", why: "/por-que-es-gratis/", en: "/?lang=en" };

export type DocKey = "about" | "faq" | "why-free" | "contact" | "source" | "privacy" | "cookies" | "terms" | "legal";

export const DOC_ROUTES: Record<DocKey, string> = {
  about: "/quienes-somos/",
  faq: SITE.faq,
  "why-free": SITE.why,
  contact: "/contacto/",
  source: "/codigo-fuente/",
  privacy: "/privacidad/",
  cookies: "/cookies-y-anuncios/",
  terms: "/terminos-de-uso/",
  legal: "/aviso-legal/",
};

export const FOOT_LINKS: [string, string][] = [
  ["Herramientas", SITE.all], ["Principios", SITE.principles], ["Código fuente", DOC_ROUTES.source], ["Quiénes somos", DOC_ROUTES.about],
  ["Preguntas frecuentes", SITE.faq], ["Por qué es gratis", SITE.why], ["Privacidad", DOC_ROUTES.privacy],
  ["Cookies y anuncios", DOC_ROUTES.cookies], ["Términos de uso", DOC_ROUTES.terms], ["Aviso legal", DOC_ROUTES.legal], ["Contacto", DOC_ROUTES.contact],
];

export const POP_IDS: ToolId[] = TOOL_IDS.slice().sort((a, b) => TOOL_NAV[b].pop - TOOL_NAV[a].pop);

export function barGroups(hist: ToolId[], cur: ToolId, n = 8): { recent: ToolId[]; popular: ToolId[] } {
  const recent = hist.slice(0, 4);
  const popular = POP_IDS.filter((id) => !recent.includes(id)).slice(0, n - recent.length);
  if (!recent.includes(cur) && !popular.includes(cur)) popular.unshift(cur);
  return { recent, popular };
}

export type OptDef =
  | { kind: "tog"; key: string; label: string; def: boolean }
  | { kind: "seg"; key: string; label: string; items: string[]; def: number; size?: "wide" | "short" }
  | { kind: "sel"; key: string; label: string; items: string[]; def: number; icon?: string }
  | { kind: "time"; key: string; label: string; edge: "start" | "end" };

export type OptValues = Record<string, number | boolean>;

export interface FileInfo {
  name: string;
  size: number;
  duration: number;
  ext: string;
}

export interface Job {
  outName: string;
  outSeconds: number;
  inputOffset: number;
  args: (input: string, output: string) => string[];
}

export interface ProcView { info: FileInfo; values: OptValues; job: Job; doneSeconds: number; speed: number; segs?: Segment[] }
export interface DoneView { info: FileInfo; values: OptValues; job: Job; outSize: number; elapsed: number; segs?: Segment[]; lang?: string | null }
export type ErrorCode = FfmpegErrorCode | "UNSUPPORTED_FORMAT" | "NO_SPEECH_DETECTED" | "WHISPER_FAILED";
export interface ErrView { info: FileInfo; code: ErrorCode; readSeconds: number | null; ratio?: number }
export interface CmpRow { label: string; size: string; name: string; detail: string; value: number }
export interface ErrInfo {
  desc: (e: ErrView) => string;
  tips: string[];
  title?: string;
  retry?: string;
  again?: boolean;
  read?: string;
  readText?: (e: ErrView) => string;
}
export interface WhisperUi {
  kind: "subtitles" | "transcribe";
  liveEmpty: string;
  copyLabel: string;
  unit: string;
  formats: { key: ExportFormat; l: string; desc: string; title: string }[];
}

export interface ToolPage {
  id: ToolId;
  engine?: "whisper";
  whisper?: WhisperUi;
  speedWord?: string;
  dlColsDesk?: string;
  notSmaller?: boolean;
  h1: [string, string, string];
  sub: string;
  accept: string;
  formats: string;
  drop: string;
  dropMobile: string;
  cta: string;
  ctaIdleTitle: string;
  opts: OptDef[];
  quick: { opt: string; items: [string, string][] };
  facts: string[];
  how: [string, string][];
  faqs: [string, string][];
  msg: { idle: string[]; prep: string[]; proc: string[]; slow: string[]; fin: string[]; done: (d: DoneView) => string[]; error: (e: ErrView) => string[] };
  note: { idle: string; processing: string; result: string; error: string };
  pend: [string, string, string];
  readLabel: string;
  procLabel: string;
  progressAria: string;
  viewResult: string;
  procSub: (v: ProcView) => string;
  runProc: (v: ProcView) => string;
  finSub: string;
  runFin: string;
  procMeta: (values: OptValues) => string;
  counters: (v: ProcView) => { l: string; v: string; u: string }[];
  selection: (info: FileInfo, values: OptValues) => [number, number];
  doneShort: (d: DoneView) => string;
  opening: string;
  tabTitle: { run: string; fin: string; done: string };
  dir: string;
  log: { start: string; done: (d: DoneView) => string };
  doneTitle: string;
  again: string;
  doneMeta: (d: DoneView) => string;
  cmp?: (d: DoneView) => { delta: string; rows: [CmpRow, CmpRow] };
  downloads: (d: DoneView) => { l: string; desc: string; title: string }[];
  errTitle: string;
  errRead: string;
  errors: Partial<Record<ErrorCode, ErrInfo>>;
  job: (info: FileInfo, values: OptValues) => Job | null;
  demo: { info: FileInfo; values: OptValues; err?: ErrorCode };
}

export const isTruncated = (e: ErrView) =>
  e.code === "DECODE_FAILED" && e.readSeconds != null && Number.isFinite(e.info.duration) && e.readSeconds < e.info.duration - 1;

export const errorLabel = (e: ErrView) => (isTruncated(e) ? `${e.code} · TRUNCATED` : e.code);

const GENERIC_ERR: ErrInfo = {
  desc: () => "El proceso se ha detenido antes de terminar. Tu archivo no se ha enviado a ningún sitio.",
  tips: ["Vuelve a intentarlo con el mismo archivo.", "Cierra otras pestañas o programas pesados para liberar memoria."],
};

export const errInfo = (tool: ToolPage, code: ErrorCode): ErrInfo => tool.errors[code] ?? tool.errors.FFMPEG_FAILED ?? GENERIC_ERR;

const CUT_FORMATS: TrimFormat[] = ["original", "mp3", "wav"];
const range = (v: OptValues) => ({ start: Number(v.start) || 0, end: Number(v.end) || 0 });
const fadeShort = (v: OptValues) =>
  v.fadeIn && v.fadeOut ? " · con fundidos" : v.fadeIn ? " · con fundido de entrada" : v.fadeOut ? " · con fundido de salida" : "";
const fadeLong = (v: OptValues) =>
  v.fadeIn && v.fadeOut ? "con fundidos de entrada y salida" : v.fadeIn ? "con fundido de entrada" : v.fadeOut ? "con fundido de salida" : "sin fundidos";
const AUDIO_TIPS = ["Si lo descargaste, vuelve a descargarlo completo.", "Ábrelo en tu reproductor para comprobar que suena entero."];

export const AUDIO_CUTTER: ToolPage = {
  id: "audio-cutter",
  h1: ["Corta y ", "recorta", "\narchivos de audio."],
  sub: "Recorta un clip al segundo exacto. Gratis, sin registro y procesado en tu equipo.",
  accept: "audio/*",
  formats: "MP3 · WAV · M4A · FLAC · OGG · sin límite de duración",
  drop: "Suelta aquí un audio",
  dropMobile: "Elige un audio",
  cta: "Cortar",
  ctaIdleTitle: "Elige un audio para empezar",
  opts: [
    { kind: "time", key: "start", label: "Inicio", edge: "start" },
    { kind: "time", key: "end", label: "Final", edge: "end" },
    { kind: "tog", key: "fadeIn", label: "Fundido de entrada", def: true },
    { kind: "tog", key: "fadeOut", label: "Fundido de salida", def: true },
    { kind: "seg", key: "format", label: "Formato", items: ["Original", "MP3", "WAV"], def: 0 },
  ],
  quick: {
    opt: "format",
    items: [
      ["Mismo formato", "Original: el recorte sale en el mismo formato que el archivo."],
      ["Ocupa poco", "MP3: funciona en cualquier reproductor."],
      ["Sin pérdida", "WAV: sin compresión, para seguir editando el recorte."],
    ],
  },
  facts: ["100 % gratis", "Sin registro", "Sin marca de agua", "No sale de tu equipo"],
  how: [
    ["Elige un audio", "Audio de cualquier duración, leído directamente de tu disco."],
    ["Marca el inicio y el final", "Elige el trozo al segundo exacto; el corte se hace en tu navegador."],
    ["Descarga el recorte", "Llévate solo ese trozo, con fundidos si los quieres."],
  ],
  faqs: [
    ["¿De verdad es gratis?", "Sí. Sin pruebas, sin créditos, sin marca de agua y sin plan de pago. Los anuncios de esta página pagan el alojamiento."],
    ["¿Se suben mis archivos?", "No. El archivo se lee y se procesa dentro de la pestaña del navegador. Puedes comprobarlo en la pestaña de red de tu navegador."],
    ["¿El código es abierto?", "El código técnico de cada herramienta sí, para que cualquiera pueda comprobar que nada sale del equipo. La interfaz y la marca no."],
    ["¿Hay límite de duración?", "No. La velocidad depende de tu equipo y de la duración del archivo."],
    ["¿Por qué la primera vez tarda más?", "El navegador descarga el procesador de audio y vídeo una sola vez (unos 31 MB) y lo guarda en caché."],
    ["¿Funciona en el móvil?", "Sí, en móviles recientes. Para archivos largos, un ordenador es bastante más rápido."],
  ],
  msg: {
    idle: ["Suelta un audio, yo lo recorto.", "Al segundo exacto.", "Tu audio no sale de aquí.", "Con fundidos, si quieres."],
    prep: ["Abriendo el audio…", "Buscando el trozo…"],
    proc: ["Cortando con cuidado…", "Suavizando los bordes.", "Va a buen ritmo."],
    slow: ["Voy despacio, pero no me paro.", "Sigo con ello, tranquilo.", "Paciencia: sigue avanzando."],
    fin: ["Guardando el recorte.", "Casi está."],
    done: (d) => ["¡Listo! Recorte hecho.", `${dec(d.job.outSeconds)} segundos justos.`, "Descárgalo cuando quieras."],
    error: (e) =>
      isTruncated(e) && e.readSeconds != null
        ? ["Este audio está incompleto.", `Se corta a los ${minSec(e.readSeconds)}.`, "¿Probamos con otro archivo?"]
        : ["¿Probamos con otro archivo?"],
  },
  note: {
    idle: "La primera vez se descarga el procesador de audio (31 MB) y queda guardado para la próxima.",
    processing: "El porcentaje también aparece en el título de la pestaña. Si la recargas, se reanuda solo con el mismo archivo.",
    result: "El recorte se conserva si recargas; descárgalo para guardarlo.",
    error: "No se ha enviado nada a ningún servidor. El audio se ha analizado en este navegador.",
  },
  pend: ["Leer el audio", "Cortar", "Guardar el recorte"],
  readLabel: "Leyendo el audio",
  procLabel: "Cortando…",
  progressAria: "Progreso del recorte",
  viewResult: "Ver el recorte",
  procSub: (v) => `${dec(v.doneSeconds)} de ${dec(v.job.outSeconds)} s`,
  runProc: (v) => {
    const r = range(v.values);
    return `Cortando de ${clockDec(r.start)} a ${clockDec(r.end)} · ${dec(v.doneSeconds)} de ${dec(v.job.outSeconds)} s`;
  },
  finSub: "Guardando el recorte",
  runFin: "Guardando el recorte",
  procMeta: (v) => {
    const r = range(v);
    return ` · de ${clockDec(r.start)} a ${clockDec(r.end)}${fadeShort(v)}`;
  },
  counters: (v) => {
    const r = range(v.values);
    return [
      { l: "Recorte", v: dec(v.doneSeconds), u: ` / ${dec(v.job.outSeconds)} s` },
      { l: "Inicio", v: clockDec(r.start), u: "" },
      { l: "Final", v: clockDec(r.end), u: "" },
      { l: "Velocidad", v: v.speed ? `×${dec(v.speed)}` : "—", u: v.speed ? " el audio" : "" },
    ];
  },
  selection: (info, v) => {
    const r = range(v);
    return info.duration > 0 ? [r.start / info.duration, r.end / info.duration] : [0, 1];
  },
  doneShort: (d) => `recorte de ${dec(d.job.outSeconds)} s`,
  opening: "abriendo el recorte…",
  tabTitle: { run: "Cortando", fin: "Listo", done: "Recorte listo" },
  dir: "cortar-audio",
  log: {
    start: "Cortando el tramo y suavizando la entrada y la salida",
    done: (d) => `Recorte listo: ${d.job.outName} · ${formatSizeEs(d.outSize)} en ${minSec(d.elapsed)}`,
  },
  doneTitle: "Recorte listo.",
  again: "Cortar otro audio",
  doneMeta: (d) => `${d.job.outName} · ${dec(d.job.outSeconds)} s · ${fadeLong(d.values)}`,
  cmp: (d) => {
    const r = range(d.values);
    return {
      delta: `${dec(d.job.outSeconds)} s`,
      rows: [
        { label: "Original", size: minSec(d.info.duration), name: d.info.name, detail: `${d.info.ext.toUpperCase()} · ${formatSizeEs(d.info.size)}`, value: d.info.duration },
        { label: "Recorte", size: clockDec(d.job.outSeconds, false), name: d.job.outName, detail: `${clockDec(r.start)} → ${clockDec(r.end)} · ${formatSizeEs(d.outSize)}`, value: d.job.outSeconds },
      ],
    };
  },
  downloads: (d) => {
    const ext = d.job.outName.split(".").pop()?.toUpperCase() ?? "";
    return [{ l: ext, desc: `${d.job.outName} · ${formatSizeEs(d.outSize)}`, title: `Descargar ${ext}` }];
  },
  errTitle: "No hemos podido leer el audio.",
  errRead: "Lectura del audio",
  errors: {
    DECODE_FAILED: {
      desc: (e) =>
        isTruncated(e) && e.readSeconds != null
          ? `El archivo parece incompleto o dañado: el sonido se corta a los ${minSec(e.readSeconds)}, aunque debería durar ${minSec(e.info.duration)}.`
          : "El archivo parece incompleto o dañado, o usa un formato que el navegador no sabe leer.",
      tips: AUDIO_TIPS,
    },
    UNSUPPORTED_FORMAT: {
      desc: () => "Este archivo no es de audio. Elige un MP3, WAV, M4A, FLAC u OGG.",
      tips: ["Comprueba que el archivo es de audio y no un documento o una imagen."],
    },
    LOAD_FAILED: {
      desc: () => "No se ha podido descargar el procesador de audio. Solo hace falta la primera vez.",
      tips: ["Comprueba tu conexión y vuelve a probar.", "Si usas un bloqueador estricto, permite los archivos de freecrow.com."],
    },
    OUT_OF_MEMORY: {
      desc: () => "Tu navegador se ha quedado sin memoria mientras cortaba el audio.",
      tips: ["Cierra otras pestañas o programas pesados y vuelve a probar.", "Con archivos muy largos, un ordenador funciona mejor que el móvil."],
    },
    FFMPEG_FAILED: {
      desc: () => "El procesador de audio se ha detenido antes de terminar el recorte.",
      tips: AUDIO_TIPS,
    },
  },
  job: (info, v) => {
    const r = range(v);
    if (!(r.end > r.start) || r.start < 0) return null;
    const ext = trimExt(info.name, CUT_FORMATS[Number(v.format)] ?? "original");
    return {
      outName: outputName(info.name, ext, "-recorte"),
      outSeconds: r.end - r.start,
      inputOffset: r.start,
      args: (i, o) => trimArgs(i, o, ext, { ...r, fadeIn: !!v.fadeIn, fadeOut: !!v.fadeOut }),
    };
  },
  demo: {
    info: { name: "cancion-verano.mp3", size: 7_800_000, duration: 204.07, ext: "mp3" },
    values: { start: 12.4, end: 41, fadeIn: true, fadeOut: true, format: 0 },
  },
};

const total = (info: FileInfo) => (Number.isFinite(info.duration) && info.duration > 0 ? info.duration : 0);
const pctDelta = (from: number, to: number) => {
  if (!(from > 0)) return "—";
  const p = Math.round((1 - to / from) * 100);
  return p >= 0 ? `−${p} %` : `+${-p} %`;
};
const SLOW = ["Voy despacio, pero no me paro.", "Sigo con ello, tranquilo.", "Paciencia: sigue avanzando."];
const PROC_NOTE = "El porcentaje también aparece en el título de la pestaña. Si la recargas, se reanuda solo con el mismo archivo.";
const FACTS = ["100 % gratis", "Sin registro", "Sin marca de agua", "No sale de tu equipo"];
const FREE_FAQ: [string, string] = ["¿De verdad es gratis?", "Sí. Sin pruebas, sin créditos, sin marca de agua y sin plan de pago. Los anuncios de esta página pagan el alojamiento."];
const UPLOAD_FAQ: [string, string] = ["¿Se suben mis archivos?", "No. El archivo se lee y se procesa dentro de la pestaña del navegador. Puedes comprobarlo en la pestaña de red de tu navegador."];
const MOBILE_FAQ: [string, string] = ["¿Funciona en el móvil?", "Sí, en móviles recientes. Para archivos largos, un ordenador es bastante más rápido."];
const FFMPEG_FAQS: [string, string][] = [
  FREE_FAQ,
  UPLOAD_FAQ,
  ["¿El código es abierto?", "El código técnico de cada herramienta sí, para que cualquiera pueda comprobar que nada sale del equipo. La interfaz y la marca no."],
  ["¿Hay límite de duración?", "No. La velocidad depende de tu equipo y de la calidad elegida."],
  ["¿Por qué la primera vez tarda más?", "El navegador descarga el procesador de audio y vídeo una sola vez (unos 31 MB) y lo guarda en caché."],
  MOBILE_FAQ,
];
const LOAD_ERR: ErrInfo = {
  desc: () => "No se ha podido descargar el procesador de audio y vídeo. Solo hace falta la primera vez.",
  tips: ["Comprueba tu conexión y vuelve a probar.", "Si usas un bloqueador estricto, permite los archivos de freecrow.com."],
  retry: "Reintentar",
  again: true,
};
const MEM_TIPS = ["Cierra otras pestañas o programas pesados y vuelve a probar.", "Con archivos muy largos, un ordenador funciona mejor que el móvil."];
const NOT_MEDIA = (kind: string, formats: string): ErrInfo => ({
  desc: () => `Este archivo no es ${kind}. Elige un ${formats}.`,
  tips: ["Comprueba que el archivo es de audio o vídeo y no un documento o una imagen."],
});

const MP3_KBPS = [128, 192, 320];
const VIDEO_TIPS = ["Comprueba que el vídeo se oiga en tu reproductor.", "Algunas grabaciones de pantalla guardan el audio en un archivo aparte."];

export const VIDEO_TO_MP3: ToolPage = {
  id: "video-to-mp3",
  speedWord: "reproducirlo",
  h1: ["Extrae el ", "audio", "\nde un vídeo en MP3."],
  sub: "Extrae el audio de cualquier vídeo. Gratis, sin registro y procesado en tu equipo.",
  accept: "video/*",
  formats: "MP4 · MOV · MKV · WEBM · AVI · FLV · sin límite de duración",
  drop: "Suelta aquí un vídeo",
  dropMobile: "Elige un vídeo",
  cta: "Extraer MP3",
  ctaIdleTitle: "Elige un vídeo para empezar",
  opts: [
    { kind: "seg", key: "quality", label: "Calidad del MP3", items: ["128 kbps", "192 kbps", "320 kbps"], def: 1 },
    { kind: "tog", key: "normalize", label: "Normalizar volumen", def: false },
  ],
  quick: {
    opt: "quality",
    items: [
      ["≈ 1 MB por minuto", "128 kbps: archivo ligero, suficiente para voz, clases y pódcasts."],
      ["≈ 1,4 MB por minuto", "192 kbps: buen equilibrio entre tamaño y calidad para casi todo."],
      ["≈ 2,4 MB por minuto", "320 kbps: la mejor calidad en MP3, pensada para música. El archivo ocupa más."],
    ],
  },
  facts: FACTS,
  how: [
    ["Elige un vídeo", "Vídeo de cualquier duración, leído directamente de tu disco."],
    ["FreeCrow extrae el audio", "El vídeo se procesa en tu navegador, así que no se sube nada."],
    ["Descarga el MP3", "Llévate el sonido listo para escuchar o editar."],
  ],
  faqs: FFMPEG_FAQS,
  msg: {
    idle: ["Suelta un vídeo, yo saco el audio.", "Tu vídeo no sale de aquí.", "Sin marca de agua.", "MP3 listo en un momento."],
    prep: ["Abriendo el vídeo…", "Afinando el oído…", "Preparando las herramientas…"],
    proc: ["Separando el sonido…", "Va a buen ritmo.", "Ni un segundo se me escapa."],
    slow: SLOW,
    fin: ["Guardando el MP3.", "Casi está."],
    done: (d) => ["¡Listo! Tu MP3 está hecho.", `Pesa un ${Math.max(0, Math.round((1 - d.outSize / Math.max(1, d.info.size)) * 100))} % menos que el vídeo.`, "Descárgalo cuando quieras."],
    error: (e) => (e.code === "NO_AUDIO_TRACK" ? ["Aquí no suena nada.", "Este vídeo es mudo.", "¿Probamos con otro vídeo?"] : ["¿Probamos con otro vídeo?"]),
  },
  note: {
    idle: "La primera vez se descarga el procesador de vídeo (31 MB) y queda guardado para la próxima.",
    processing: PROC_NOTE,
    result: "El MP3 se conserva si recargas; descárgalo para guardarlo.",
    error: "No se ha enviado nada a ningún servidor. El vídeo se ha analizado entero en este navegador.",
  },
  pend: ["Leer el vídeo", "Extraer el audio", "Guardar el MP3"],
  readLabel: "Leyendo el vídeo",
  procLabel: "Extrayendo el audio…",
  progressAria: "Progreso de la extracción",
  viewResult: "Ver el MP3",
  procSub: (v) => `${minSec(v.doneSeconds)} de ${minSec(v.job.outSeconds)}`,
  runProc: (v) => `Extrayendo el audio · ${minSec(v.doneSeconds)} de ${minSec(v.job.outSeconds)}`,
  finSub: "Guardando el MP3",
  runFin: "Comprobando el MP3",
  procMeta: (v) => ` · MP3 a ${MP3_KBPS[Number(v.quality)] ?? 192} kbps${v.normalize ? " · volumen normalizado" : ""}`,
  counters: (v) => {
    const kbps = MP3_KBPS[Number(v.values.quality)] ?? 192;
    return [
      { l: "Vídeo leído", v: minSec(v.doneSeconds), u: ` / ${minSec(v.job.outSeconds)}` },
      { l: "Audio extraído", v: dec((kbps * 1000 * v.doneSeconds) / 8 / 1e6), u: " MB" },
      { l: "Calidad", v: String(kbps), u: " kbps" },
      { l: "Velocidad", v: v.speed ? `×${dec(v.speed)}` : "—", u: v.speed ? " el vídeo" : "" },
    ];
  },
  selection: () => [0, 1],
  doneShort: (d) => `MP3 de ${formatSizeEs(d.outSize)}`,
  opening: "abriendo el MP3…",
  tabTitle: { run: "Extrayendo", fin: "Listo", done: "MP3 listo" },
  dir: "video-a-mp3",
  log: {
    start: "Separando el sonido y guardándolo en MP3",
    done: (d) => `MP3 listo: ${d.job.outName} · ${formatSizeEs(d.outSize)} en ${minSec(d.elapsed)}`,
  },
  doneTitle: "Tu MP3 está listo.",
  again: "Extraer de otro vídeo",
  doneMeta: (d) => `${d.job.outName} · ${minSec(d.job.outSeconds)} · ${MP3_KBPS[Number(d.values.quality)] ?? 192} kbps`,
  cmp: (d) => ({
    delta: pctDelta(d.info.size, d.outSize),
    rows: [
      { label: "Vídeo", size: formatSizeEs(d.info.size), name: d.info.name, detail: d.info.ext.toUpperCase(), value: d.info.size },
      { label: "Audio", size: formatSizeEs(d.outSize), name: d.job.outName, detail: `MP3 · ${MP3_KBPS[Number(d.values.quality)] ?? 192} kbps`, value: d.outSize },
    ],
  }),
  downloads: (d) => [{ l: "MP3", desc: `${d.job.outName} · ${formatSizeEs(d.outSize)}`, title: "Descargar MP3" }],
  errTitle: "No hemos podido extraer el audio.",
  errRead: "Lectura del vídeo",
  errors: {
    NO_AUDIO_TRACK: {
      title: "Este vídeo no tiene pista de audio.",
      desc: () => "Hemos leído el archivo entero y solo contiene imagen. No hay ningún sonido que extraer.",
      tips: VIDEO_TIPS,
      retry: "Probar con otro vídeo",
      readText: (e) => `${minSec(total(e.info))} de ${minSec(total(e.info))} leídos · 0 pistas de audio`,
      read: "Lectura del vídeo",
    },
    DECODE_FAILED: {
      desc: (e) =>
        isTruncated(e) && e.readSeconds != null
          ? `El vídeo parece incompleto o dañado: se corta a los ${minSec(e.readSeconds)}, aunque debería durar ${minSec(e.info.duration)}.`
          : "El vídeo parece incompleto o dañado, o usa un formato que el navegador no sabe leer.",
      tips: ["Si lo descargaste, vuelve a descargarlo completo.", ...VIDEO_TIPS],
      retry: "Probar con otro vídeo",
    },
    UNSUPPORTED_FORMAT: NOT_MEDIA("un vídeo", "MP4, MOV, MKV, WEBM o AVI"),
    LOAD_FAILED: LOAD_ERR,
    OUT_OF_MEMORY: { desc: () => "Tu navegador se ha quedado sin memoria mientras leía el vídeo.", tips: MEM_TIPS, retry: "Reintentar", again: true },
    FFMPEG_FAILED: { desc: () => "El procesador de vídeo se ha detenido antes de terminar el MP3.", tips: VIDEO_TIPS },
  },
  job: (info, v) => ({
    outName: outputName(info.name, "mp3"),
    outSeconds: total(info),
    inputOffset: 0,
    args: (i, o) => mp3Args(i, o, { bitrate: MP3_KBPS[Number(v.quality)] ?? 192, normalize: !!v.normalize }),
  }),
  demo: {
    info: { name: "entrevista-ana-garcia.mp4", size: 86_300_000, duration: 252.36, ext: "mp4" },
    values: { quality: 1, normalize: false },
    err: "NO_AUDIO_TRACK",
  },
};

const CONV_FORMATS: AudioFormat[] = ["mp3", "wav", "m4a", "flac", "ogg"];
const CONV_KBPS = [128, 192, 256, 320];
const CONV_QUAL = ["Normal", "Buena", "Alta", "Máxima"];
const lossless = (f: AudioFormat) => f === "wav" || f === "flac";
const convOf = (v: OptValues) => {
  const format = CONV_FORMATS[Number(v.format)] ?? "mp3";
  const q = Number(v.quality ?? 2);
  return { format, up: format.toUpperCase(), kbps: CONV_KBPS[q] ?? 256, qual: CONV_QUAL[q] ?? "Alta", lossless: lossless(format) };
};

export const AUDIO_CONVERTER: ToolPage = {
  id: "audio-converter",
  speedWord: "reproducirlo",
  h1: ["Convierte audio\n", "entre formatos", "."],
  sub: "WAV, MP3, M4A, FLAC, OGG: de uno a otro. Gratis, sin registro y procesado en tu equipo.",
  accept: "audio/*",
  formats: "MP3 · WAV · M4A · FLAC · OGG · AAC · OPUS · sin límite de duración",
  drop: "Suelta aquí un audio",
  dropMobile: "Elige un audio",
  cta: "Convertir",
  ctaIdleTitle: "Elige un audio para empezar",
  opts: [
    { kind: "seg", key: "format", label: "Convertir a", items: ["MP3", "WAV", "M4A", "FLAC", "OGG"], def: 0, size: "wide" },
    { kind: "sel", key: "quality", label: "Calidad", items: ["Normal · 128 kbps", "Buena · 192 kbps", "Alta · 256 kbps", "Máxima · 320 kbps"], def: 2 },
  ],
  quick: {
    opt: "format",
    items: [
      ["Ocupa poco", "MP3: funciona en cualquier reproductor y ocupa poco."],
      ["Sin pérdida", "WAV: sin compresión, ideal para seguir editando. Ocupa mucho."],
      ["Ocupa poco", "M4A: suena mejor que un MP3 del mismo tamaño. Ideal para Apple."],
      ["Sin pérdida", "FLAC: la calidad del original en la mitad de espacio que un WAV."],
      ["Ocupa poco", "OGG: formato abierto, muy usado en web y videojuegos."],
    ],
  },
  facts: FACTS,
  how: [
    ["Elige un audio", "Audio de cualquier duración, leído directamente de tu disco."],
    ["FreeCrow lo convierte", "El audio se procesa en tu navegador, así que no se sube nada."],
    ["Descarga el nuevo formato", "Llévate el audio en MP3, WAV, M4A, FLAC u OGG."],
  ],
  faqs: FFMPEG_FAQS,
  msg: {
    idle: ["Suelta un audio, yo lo convierto.", "De WAV a MP3, o al revés.", "Tu audio no sale de aquí.", "Sin marca de agua."],
    prep: ["Abriendo el audio…", "Preparando las herramientas…"],
    proc: ["Convirtiendo…", "Va a buen ritmo.", "Sin perder detalle."],
    slow: SLOW,
    fin: ["Guardando el archivo.", "Casi está."],
    done: (d) => {
      const p = Math.round((1 - d.outSize / Math.max(1, d.info.size)) * 100);
      return ["¡Listo! Ya está convertido.", p > 0 ? `Ocupa un ${p} % menos.` : `Ahora en ${convOf(d.values).up}.`, "Descárgalo cuando quieras."];
    },
    error: () => ["Este archivo se me resiste.", "¿Probamos con otro archivo?"],
  },
  note: {
    idle: "La primera vez se descarga el procesador de audio (31 MB) y queda guardado para la próxima.",
    processing: PROC_NOTE,
    result: "El archivo convertido se conserva si recargas; descárgalo para guardarlo.",
    error: "No se ha enviado nada a ningún servidor. El archivo se ha analizado en este navegador.",
  },
  pend: ["Leer el audio", "Convertir", "Guardar el archivo"],
  readLabel: "Leyendo el audio",
  procLabel: "Convirtiendo…",
  progressAria: "Progreso de la conversión",
  viewResult: "Ver el resultado",
  procSub: (v) => `${minSec(v.doneSeconds)} de ${minSec(v.job.outSeconds)}`,
  runProc: (v) => `De ${v.info.ext.toUpperCase()} a ${convOf(v.values).up} · ${minSec(v.doneSeconds)} de ${minSec(v.job.outSeconds)}`,
  finSub: "Guardando el archivo",
  runFin: "Comprobando el archivo",
  procMeta: (v) => {
    const c = convOf(v);
    return ` · a ${c.up}${c.lossless ? " · sin pérdida" : ` · calidad ${c.qual}`}`;
  },
  counters: (v) => {
    const c = convOf(v.values);
    return [
      { l: "Audio convertido", v: minSec(v.doneSeconds), u: ` / ${minSec(v.job.outSeconds)}` },
      { l: "Tamaño", v: c.lossless ? "—" : dec((c.kbps * 1000 * v.doneSeconds) / 8 / 1e6), u: c.lossless ? "" : " MB" },
      { l: "Formato", v: c.up, u: c.lossless ? " · sin pérdida" : ` · ${c.kbps} kbps` },
      { l: "Velocidad", v: v.speed ? `×${dec(v.speed)}` : "—", u: v.speed ? " el audio" : "" },
    ];
  },
  selection: () => [0, 1],
  doneShort: (d) => `${convOf(d.values).up} de ${formatSizeEs(d.outSize)}`,
  opening: "abriendo el resultado…",
  tabTitle: { run: "Convirtiendo", fin: "Lista", done: "Conversión lista" },
  dir: "conversor-audio",
  log: {
    start: "Convirtiendo al nuevo formato",
    done: (d) => `Conversión lista: ${d.job.outName} · ${formatSizeEs(d.outSize)} en ${minSec(d.elapsed)}`,
  },
  doneTitle: "Conversión lista.",
  again: "Convertir otro audio",
  doneMeta: (d) => {
    const c = convOf(d.values);
    return `${d.job.outName} · de ${d.info.ext.toUpperCase()} a ${c.up} · ${minSec(d.job.outSeconds)}${c.lossless ? "" : ` · ${c.kbps} kbps`}`;
  },
  cmp: (d) => {
    const c = convOf(d.values);
    return {
      delta: pctDelta(d.info.size, d.outSize),
      rows: [
        { label: "Original", size: formatSizeEs(d.info.size), name: d.info.name, detail: d.info.ext.toUpperCase(), value: d.info.size },
        { label: "Resultado", size: formatSizeEs(d.outSize), name: d.job.outName, detail: c.lossless ? `${c.up} · sin pérdida` : `${c.up} · ${c.kbps} kbps`, value: d.outSize },
      ],
    };
  },
  downloads: (d) => {
    const up = convOf(d.values).up;
    return [{ l: up, desc: `${d.job.outName} · ${formatSizeEs(d.outSize)}`, title: `Descargar ${up}` }];
  },
  errTitle: "No hemos podido convertir el audio.",
  errRead: "Lectura del audio",
  errors: {
    DECODE_FAILED: {
      title: "Este formato todavía no es compatible.",
      desc: () => "El conversor no sabe leer este archivo: puede estar dañado o usar un formato poco común, como las notas de voz AMR de algunos móviles.",
      tips: ["Admitimos MP3, WAV, M4A, FLAC, OGG, AAC y OPUS.", "Si la grabación viene del móvil, expórtala desde la app como M4A."],
    },
    UNSUPPORTED_FORMAT: NOT_MEDIA("de audio", "MP3, WAV, M4A, FLAC u OGG"),
    LOAD_FAILED: LOAD_ERR,
    OUT_OF_MEMORY: { desc: () => "Tu navegador se ha quedado sin memoria mientras convertía el audio.", tips: MEM_TIPS, retry: "Reintentar", again: true },
    FFMPEG_FAILED: { desc: () => "El procesador de audio se ha detenido antes de terminar la conversión.", tips: ["Admitimos MP3, WAV, M4A, FLAC, OGG, AAC y OPUS.", "Ábrelo en tu reproductor para comprobar que suena entero."] },
  },
  job: (info, v) => {
    const c = convOf(v);
    return {
      outName: outputName(info.name, c.format, info.ext === c.format ? "-convertido" : ""),
      outSeconds: total(info),
      inputOffset: 0,
      args: (i, o) => audioArgs(i, o, { format: c.format, bitrate: c.kbps }),
    };
  },
  demo: {
    info: { name: "grabacion-ensayo.wav", size: 48_200_000, duration: 276.12, ext: "wav" },
    values: { format: 0, quality: 2 },
  },
};

const CRF = [23, 28, 33];
const SAVING = [35, 65, 85];
const HEIGHTS = [0, 1080, 720, 480];
const LEVELS = ["Ligera", "Equilibrada", "Fuerte"];
const RES = ["Original", "1080p", "720p", "480p"];
const COMP_TIPS = ["Cierra otras pestañas y vuelve a intentarlo.", "Elige una resolución menor, por ejemplo 1080p o 720p.", "En un ordenador irá mejor que en el móvil."];

export const NOT_SMALLER = {
  message: "El resultado no es más pequeño que el original; conserva el original.",
  detail: "Este vídeo ya estaba bien comprimido. Si necesitas que ocupe menos, prueba con una resolución menor.",
};

export const VIDEO_COMPRESSOR: ToolPage = {
  id: "video-compressor",
  speedWord: "verlo",
  notSmaller: true,
  h1: ["Reduce el ", "tamaño", "\nde un vídeo."],
  sub: "Aligera vídeos pesados para enviarlos. Gratis, sin registro y procesado en tu equipo.",
  accept: "video/*",
  formats: "MP4 · MOV · MKV · WEBM · AVI · sin límite de duración",
  drop: "Suelta aquí un vídeo",
  dropMobile: "Elige un vídeo",
  cta: "Comprimir",
  ctaIdleTitle: "Elige un vídeo para empezar",
  opts: [
    { kind: "seg", key: "level", label: "Compresión", items: LEVELS, def: 1 },
    { kind: "sel", key: "res", label: "Resolución", items: RES, def: 0 },
    { kind: "tog", key: "mute", label: "Quitar el audio", def: false },
  ],
  quick: {
    opt: "level",
    items: [
      ["≈ 35 % menos", "Ligera: casi sin diferencia visible respecto al original."],
      ["≈ 65 % menos", "Equilibrada: buena calidad para enviar por chat o por correo."],
      ["≈ 85 % menos", "Fuerte: el archivo más pequeño; se nota en los detalles finos."],
    ],
  },
  facts: FACTS,
  how: [
    ["Elige un vídeo", "Vídeo de cualquier duración, leído directamente de tu disco."],
    ["FreeCrow lo comprime", "El vídeo se procesa en tu navegador, así que no se sube nada."],
    ["Descarga el vídeo", "Llévate un MP4 más ligero, listo para enviar."],
  ],
  faqs: [
    ...FFMPEG_FAQS.slice(0, 5),
    ["¿Por qué mi vídeo comprimido no ocupa menos?", "Si el original ya estaba bien comprimido, volver a comprimirlo con la misma resolución no ahorra espacio. En ese caso te avisamos y te recomendamos conservar el original. Si necesitas que ocupe menos, prueba con una resolución menor."],
    MOBILE_FAQ,
  ],
  msg: {
    idle: ["Suelta un vídeo, yo lo aligero.", "Para enviarlo por chat o correo.", "Tu vídeo no sale de aquí.", "Sin marca de agua."],
    prep: ["Abriendo el vídeo…", "Preparando las herramientas…"],
    proc: ["Apretando cada fotograma…", "Va a buen ritmo.", "Sin perder calidad visible."],
    slow: SLOW,
    fin: ["Guardando el vídeo.", "Casi está."],
    done: (d) =>
      d.outSize >= d.info.size
        ? ["Este ya venía bien comprimido.", "Quédate con el original."]
        : ["¡Listo! Vídeo más ligero.", `Ocupa un ${Math.round((1 - d.outSize / Math.max(1, d.info.size)) * 100)} % menos.`, "Descárgalo cuando quieras."],
    error: (e) => (e.code === "OUT_OF_MEMORY" ? ["Me he quedado sin memoria.", "Este vídeo es enorme.", "¿Probamos con menos resolución?"] : ["¿Probamos con otro vídeo?"]),
  },
  note: {
    idle: "La primera vez se descarga el procesador de vídeo (31 MB) y queda guardado para la próxima.",
    processing: PROC_NOTE,
    result: "El vídeo comprimido se conserva si recargas; descárgalo para guardarlo.",
    error: "No se ha enviado nada a ningún servidor. El vídeo se ha procesado en este navegador.",
  },
  pend: ["Leer el vídeo", "Comprimir", "Guardar el vídeo"],
  readLabel: "Leyendo el vídeo",
  procLabel: "Comprimiendo…",
  progressAria: "Progreso de la compresión",
  viewResult: "Ver el resultado",
  procSub: (v) => `${minSec(v.doneSeconds)} de ${minSec(v.job.outSeconds)}`,
  runProc: (v) => `Comprimiendo el vídeo · ${minSec(v.doneSeconds)} de ${minSec(v.job.outSeconds)}`,
  finSub: "Guardando el vídeo",
  runFin: "Preparando el vídeo para que se reproduzca al instante",
  procMeta: (v) => ` · ${RES[Number(v.res)] ?? "Original"} · compresión ${LEVELS[Number(v.level)] ?? "Equilibrada"}${v.mute ? " · sin audio" : ""}`,
  counters: (v) => {
    const saving = SAVING[Number(v.values.level)] ?? 65;
    const ratio = v.job.outSeconds > 0 ? v.doneSeconds / v.job.outSeconds : 0;
    return [
      { l: "Vídeo comprimido", v: minSec(v.doneSeconds), u: ` / ${minSec(v.job.outSeconds)}` },
      { l: "Tamaño", v: dec((v.info.size * (1 - saving / 100) * ratio) / 1e6), u: " MB" },
      { l: "Ahorro previsto", v: `−${saving}`, u: " %" },
      { l: "Velocidad", v: v.speed ? `×${dec(v.speed)}` : "—", u: v.speed ? " el vídeo" : "" },
    ];
  },
  selection: () => [0, 1],
  doneShort: (d) => `vídeo de ${formatSizeEs(d.outSize)}`,
  opening: "abriendo el resultado…",
  tabTitle: { run: "Comprimiendo", fin: "Listo", done: "Vídeo comprimido" },
  dir: "compresor-video",
  log: {
    start: "Comprimiendo el vídeo fotograma a fotograma",
    done: (d) => `Vídeo comprimido: ${d.job.outName} · ${formatSizeEs(d.outSize)} en ${minSec(d.elapsed)} (${pctDelta(d.info.size, d.outSize)})`,
  },
  doneTitle: "Vídeo comprimido.",
  again: "Comprimir otro vídeo",
  doneMeta: (d) => `${d.job.outName} · ${minSec(d.job.outSeconds)} · ${RES[Number(d.values.res)] ?? "Original"} · compresión ${LEVELS[Number(d.values.level)] ?? "Equilibrada"}`,
  cmp: (d) => ({
    delta: pctDelta(d.info.size, d.outSize),
    rows: [
      { label: "Original", size: formatSizeEs(d.info.size), name: d.info.name, detail: d.info.ext.toUpperCase(), value: d.info.size },
      { label: "Resultado", size: formatSizeEs(d.outSize), name: d.job.outName, detail: `MP4 · ${RES[Number(d.values.res)] ?? "Original"}`, value: d.outSize },
    ],
  }),
  downloads: (d) => [{ l: "MP4", desc: `${d.job.outName} · ${formatSizeEs(d.outSize)}`, title: "Descargar vídeo" }],
  errTitle: "No hemos podido comprimir el vídeo.",
  errRead: "Compresión",
  errors: {
    OUT_OF_MEMORY: {
      title: "El navegador se ha quedado sin memoria.",
      desc: () => "Este vídeo necesita más memoria de la que el navegador puede usar en esta pestaña. Se ha detenido sin dejar archivos a medias.",
      tips: COMP_TIPS,
      retry: "Reintentar",
      again: true,
      readText: (e) => `${minSec(e.readSeconds ?? 0)} de ${minSec(total(e.info))} comprimidos · detenido sin archivos a medias`,
    },
    DECODE_FAILED: {
      desc: (e) =>
        isTruncated(e) && e.readSeconds != null
          ? `El vídeo parece incompleto o dañado: se corta a los ${minSec(e.readSeconds)}, aunque debería durar ${minSec(e.info.duration)}.`
          : "El vídeo parece incompleto o dañado, o usa un formato que el navegador no sabe leer.",
      tips: ["Si lo descargaste, vuelve a descargarlo completo.", "Ábrelo en tu reproductor para comprobar que se ve entero."],
      retry: "Probar con otro vídeo",
    },
    UNSUPPORTED_FORMAT: NOT_MEDIA("un vídeo", "MP4, MOV, MKV, WEBM o AVI"),
    LOAD_FAILED: LOAD_ERR,
    FFMPEG_FAILED: { desc: () => "El procesador de vídeo se ha detenido antes de terminar la compresión.", tips: COMP_TIPS, retry: "Reintentar", again: true },
  },
  job: (info, v) => ({
    outName: outputName(info.name, "mp4", "-comprimido"),
    outSeconds: total(info),
    inputOffset: 0,
    args: (i, o) => compressArgs(i, o, { crf: CRF[Number(v.level)] ?? 28, height: HEIGHTS[Number(v.res)] ?? 0, mute: !!v.mute }),
  }),
  demo: {
    info: { name: "cumple-lucia.mov", size: 18_400_000, duration: 106.2, ext: "mov" },
    values: { level: 1, res: 0, mute: false },
    err: "OUT_OF_MEMORY",
  },
};

export const WHISPER_LANGS = ["Detectar automáticamente", "Inglés", "Español", "Francés", "Alemán", "Italiano", "Portugués", "Neerlandés", "Polaco", "Japonés", "Catalán", "Gallego", "Euskera", "Chino", "Árabe", "Ruso"];
export const WHISPER_LANG_CODES = ["auto", "en", "es", "fr", "de", "it", "pt", "nl", "pl", "ja", "ca", "gl", "eu", "zh", "ar", "ru"];
export const WHISPER_MODELS = ["whisper-tiny", "whisper-base", "whisper-small"];
export const WHISPER_QUAL = [
  { l: "Rápida", mb: 40, perHour: "≈6 min", note: "para notas de voz y borradores." },
  { l: "Equilibrada", mb: 150, perHour: "≈15 min", note: "buena precisión para la mayoría de grabaciones." },
  { l: "Máxima", mb: 480, perHour: "≈40 min", note: "más lenta, pero mejor con ruido, música o acentos marcados." },
];
const LANG_NAME: Record<string, string> = {
  en: "inglés", es: "español", fr: "francés", de: "alemán", it: "italiano", pt: "portugués", nl: "neerlandés", pl: "polaco",
  sv: "sueco", ja: "japonés", ca: "catalán", gl: "gallego", eu: "euskera", zh: "chino", ar: "árabe", ru: "ruso",
};
export const langLabel = (values: OptValues, detected?: string | null) => {
  const i = Number(values.lang) || 0;
  if (i > 0) return (WHISPER_LANGS[i] ?? "").toLowerCase();
  return detected ? `${LANG_NAME[detected] ?? detected} (detectado)` : "idioma automático";
};
export const wordCount = (segs: Segment[] = []) => segs.reduce((n, s) => n + s.text.split(/\s+/).filter(Boolean).length, 0);
export const fragTotal = (info: FileInfo) => Math.max(1, Math.ceil(total(info) / 30));
export const fragDone = (v: ProcView) => Math.min(fragTotal(v.info), Math.floor((v.job.outSeconds > 0 ? v.doneSeconds / v.job.outSeconds : 0) * fragTotal(v.info) + 1e-6));
const whisperMeta = (v: OptValues, extra = "") => ` · calidad ${WHISPER_QUAL[Number(v.quality)]?.l ?? "Equilibrada"}${extra} · ${langLabel(v)}`;
const WHISPER_FAQS = (unit: string): [string, string][] => [
  FREE_FAQ,
  UPLOAD_FAQ,
  ["¿El código es abierto?", "El código técnico de cada herramienta sí, para que cualquiera pueda comprobar que nada sale del equipo. La interfaz y la marca no. El modelo de voz, Whisper, lo publica OpenAI con licencia MIT."],
  ["¿Qué idiomas admite?", "Whisper admite 99 idiomas y detecta automáticamente el que se habla. También puedes elegirlo tú."],
  ["¿Hay límite de duración?", `No. La velocidad depende de tu equipo, de la duración del ${unit} y de la calidad elegida.`],
  ["¿Por qué la primera vez tarda más?", "El navegador descarga el modelo de voz una sola vez (de 40 a 480 MB según la calidad) y lo guarda en caché."],
  MOBILE_FAQ,
];
const WHISPER_OPTS: OptDef[] = [
  { kind: "sel", key: "lang", label: "Idioma del audio", items: WHISPER_LANGS, def: 0, icon: "/art/i-globe-ink.svg" },
  { kind: "seg", key: "quality", label: "Calidad", items: WHISPER_QUAL.map((q) => q.l), def: 1 },
];
const whisperQuick = (unit: string): [string, string][] =>
  WHISPER_QUAL.map((q) => [`Descarga única · ${q.mb} MB`, `${q.l}: modelo de ${q.mb} MB, ${q.note} Tarda ${q.perHour} por cada hora de ${unit} en un portátil reciente.`]);
const MODEL_ERR: ErrInfo = {
  title: "No se ha podido descargar el modelo de voz.",
  desc: () => "La conexión se cortó durante la descarga del modelo de voz. Lo que ya se había descargado se conserva en este navegador. Tu archivo no se ha enviado a ningún sitio.",
  tips: ["Comprueba tu conexión a internet y vuelve a intentarlo.", "Si estás en una red con restricciones (oficina, VPN), prueba con otra.", "Con la calidad Rápida el modelo pesa 40 MB y tarda menos en descargarse."],
  retry: "Reintentar la descarga",
  again: true,
  read: "Descarga del modelo de voz",
  readText: (e) => `${Math.round((e.ratio ?? 0) * 100)} % descargado · detenida`,
};
const whisperJob = (ext: string) => (info: FileInfo): Job => ({
  outName: outputName(info.name, ext),
  outSeconds: total(info),
  inputOffset: 0,
  args: () => [],
});
const DEMO_LINES: [number, string][] = [
  [0, "Bienvenidos a Cuaderno de Campo. Hoy: el pájaro más listo de tu barrio."],
  [6, "Los cuervos reconocen caras humanas concretas y las recuerdan durante años."],
  [12, "Así que si alguno te ha regañado desde una farola, seguramente sabía muy bien quién eras."],
  [19, "Unos investigadores lo comprobaron con máscaras de goma mientras capturaban y anillaban a unos pocos."],
  [26, "Años después, cuervos que nunca habían sido capturados seguían acosando a quien llevara esa máscara."],
  [33, "Lo habían aprendido de los demás. Eso es cultura, transmitida de pájaro en pájaro."],
  [40, "También usan herramientas: doblan alambre en forma de gancho para sacar comida de tubos estrechos."],
  [47, "Y sí, guardan rencor. Pero también recuerdan los favores."],
  [52, "Así que trata bien a los cuervos de tu calle."],
  [56, "Gracias por escucharnos. Hasta la semana que viene."],
];
export const DEMO_SEGMENTS: Segment[] = DEMO_LINES.map(([start, text], i) => ({ start, end: DEMO_LINES[i + 1]?.[0] ?? 58, text }));
const whisperErrors = (subject: string, retry: string, tips: string[]): Partial<Record<ErrorCode, ErrInfo>> => ({
  NO_SPEECH_DETECTED: {
    title: `No hemos detectado voz en ${subject}.`,
    desc: () => "El archivo tiene sonido, pero solo contiene música o silencio. Whisper necesita voz para escribir el texto.",
    tips,
    retry,
    read: "Búsqueda de voz",
    readText: (e) => `${minSec(total(e.info))} de ${minSec(total(e.info))} analizados · 0 s de voz detectada`,
  },
  LOAD_FAILED: MODEL_ERR,
  DECODE_FAILED: {
    title: "No hemos podido leer el sonido del archivo.",
    desc: () => "El navegador no ha podido sacar el audio de este archivo. Puede estar dañado, no tener pista de audio o usar un formato que el navegador no sabe leer.",
    tips: ["Comprueba que el archivo se oiga en tu reproductor.", "Prueba con el mismo contenido en MP4, MP3 o WAV."],
    retry,
  },
  UNSUPPORTED_FORMAT: NOT_MEDIA("de audio ni de vídeo", "MP4, MOV, WEBM, MP3, WAV o M4A"),
  OUT_OF_MEMORY: { desc: () => "Tu navegador se ha quedado sin memoria mientras transcribía.", tips: [...MEM_TIPS, "Con la calidad Rápida se usa menos memoria."], retry: "Reintentar", again: true },
  WHISPER_FAILED: { desc: () => "El modelo de voz se ha detenido antes de terminar. Tu archivo no se ha enviado a ningún sitio.", tips: ["Vuelve a intentarlo; lo descargado sigue guardado.", ...MEM_TIPS], retry: "Reintentar", again: true },
});

export const SUBTITLES: ToolPage = {
  id: "subtitles",
  engine: "whisper",
  speedWord: "ver el vídeo",
  whisper: {
    kind: "subtitles",
    liveEmpty: "Los subtítulos irán apareciendo aquí en cuanto empiece la transcripción.",
    copyLabel: "Copiar SRT",
    unit: "vídeo",
    formats: [
      { key: "srt", l: "SRT", desc: "Subtítulos para editores de vídeo", title: "Subtítulos SubRip" },
      { key: "vtt", l: "VTT", desc: "Subtítulos para reproductores web", title: "Subtítulos WebVTT" },
    ],
  },
  h1: ["Genera ", "subtítulos", "\npara cualquier vídeo."],
  sub: "Subtitula un vídeo y exporta SRT o VTT. Gratis, sin registro y procesado en tu equipo.",
  accept: "video/*,audio/*",
  formats: "MP4 · MOV · MKV · WEBM · AVI · MP3 · WAV · sin límite de duración",
  drop: "Suelta aquí un vídeo",
  dropMobile: "Elige un vídeo",
  cta: "Generar subtítulos",
  ctaIdleTitle: "Elige un vídeo para empezar",
  opts: [...WHISPER_OPTS, { kind: "seg", key: "lines", label: "Líneas por subtítulo", items: ["1", "2"], def: 1, size: "short" }],
  quick: { opt: "quality", items: whisperQuick("vídeo") },
  facts: ["Sin límite de duración", "100 % gratis", "Sin registro", "No sale de tu equipo"],
  how: [
    ["Elige un vídeo", "Vídeo de cualquier duración, leído directamente de tu disco."],
    ["Whisper genera los subtítulos", "El modelo de voz funciona en tu navegador, así que no se sube nada."],
    ["Descarga SRT o VTT", "Llévate los subtítulos listos para tu editor o tu reproductor."],
  ],
  faqs: WHISPER_FAQS("vídeo"),
  msg: {
    idle: ["Suelta un vídeo, yo lo subtitulo.", "Detecto el idioma yo solo.", "Tu vídeo no sale de aquí.", "Sin límite de duración."],
    prep: ["Afinando el oído…", "Preparando el cuaderno…", "Desempolvando el modelo de voz…"],
    proc: ["Escuchando con atención…", "Cortando en subtítulos.", "Va a buen ritmo.", "Ni una coma se me escapa."],
    slow: SLOW,
    fin: ["Cuadrando los tiempos.", "Preparando SRT y VTT.", "Casi está."],
    done: (d) => ["¡Listo! Subtítulos hechos.", `${d.outSize} subtítulos, ni uno menos.`, "Descárgalos en SRT o VTT."],
    error: (e) => (e.code === "NO_SPEECH_DETECTED" ? ["Aquí no habla nadie.", "Solo oigo música.", "¿Probamos con otro vídeo?"] : ["¿Probamos otra vez?"]),
  },
  note: {
    idle: "La primera vez que usas una calidad se descarga su modelo de voz y queda guardado para la próxima.",
    processing: PROC_NOTE,
    result: "Los subtítulos solo existen en esta pestaña: descárgalos antes de cerrarla.",
    error: "No se ha enviado nada a ningún servidor. El vídeo se ha analizado entero en este navegador.",
  },
  pend: ["Leer y preparar", "Transcribir", "Tiempos y formatos"],
  readLabel: "Leyendo el vídeo",
  procLabel: "Generando subtítulos…",
  progressAria: "Progreso de los subtítulos",
  viewResult: "Ver los subtítulos",
  procSub: (v) => `${fragDone(v)} de ${fragTotal(v.info)} fragmentos`,
  runProc: (v) => `Transcribiendo el fragmento ${Math.min(fragTotal(v.info), fragDone(v) + 1)} de ${fragTotal(v.info)}`,
  finSub: "Creando SRT y VTT",
  runFin: "Ajustando los tiempos y preparando SRT y VTT",
  procMeta: (v) => whisperMeta(v, ` · ${Number(v.lines) === 0 ? "1 línea" : "2 líneas"}`),
  counters: (v) => [
    { l: "Vídeo procesado", v: minSec(v.doneSeconds), u: ` / ${minSec(v.job.outSeconds)}` },
    { l: "Subtítulos", v: String(v.segs?.length ?? 0), u: "" },
    { l: "Palabras", v: String(wordCount(v.segs)), u: "" },
    { l: "Velocidad", v: v.speed ? `×${dec(v.speed)}` : "—", u: v.speed ? " el audio" : "" },
  ],
  selection: () => [0, 1],
  doneShort: (d) => `${d.outSize} subtítulos`,
  opening: "abriendo los subtítulos…",
  tabTitle: { run: "Subtitulando", fin: "Listos", done: "Subtítulos listos" },
  dir: "subtitulos",
  log: {
    start: "Transcribiendo con Whisper dentro de tu navegador",
    done: (d) => `Subtítulos listos: ${d.outSize} subtítulos en ${minSec(d.elapsed)}`,
  },
  doneTitle: "Subtítulos listos.",
  again: "Subtitular otro vídeo",
  doneMeta: (d) => `${d.info.name} · ${minSec(d.job.outSeconds)} · ${d.outSize} subtítulos · ${langLabel(d.values, d.lang)}`,
  downloads: () => [],
  errTitle: "No hemos podido generar los subtítulos.",
  errRead: "Lectura del vídeo",
  errors: whisperErrors("el vídeo", "Probar con otro vídeo", [
    "Comprueba que el vídeo tenga diálogo o narración.",
    "Si la voz suena baja bajo la música, prueba con la calidad Máxima.",
    "Si el idioma detectado no es el correcto, elígelo a mano.",
  ]),
  job: whisperJob("srt"),
  demo: {
    info: { name: "tutorial-acuarela.mp4", size: 24_600_000, duration: 58.03, ext: "mp4" },
    values: { lang: 0, quality: 1, lines: 1 },
    err: "NO_SPEECH_DETECTED",
  },
};

export const TRANSCRIBE: ToolPage = {
  id: "transcribe",
  engine: "whisper",
  speedWord: "escucharlo",
  dlColsDesk: "repeat(2,minmax(0,1fr))",
  whisper: {
    kind: "transcribe",
    liveEmpty: "El texto irá apareciendo aquí en cuanto empiece la transcripción.",
    copyLabel: "Copiar texto",
    unit: "audio",
    formats: [
      { key: "txt", l: "TXT", desc: "Texto plano, para leer o pegar donde quieras", title: "Texto plano" },
      { key: "srt", l: "SRT", desc: "Subtítulos para editores de vídeo", title: "Subtítulos SubRip" },
      { key: "vtt", l: "VTT", desc: "Subtítulos para reproductores web", title: "Subtítulos WebVTT" },
      { key: "json", l: "JSON", desc: "Fragmentos con inicio y fin, para programar", title: "Segmentos con tiempos" },
      { key: "csv", l: "CSV", desc: "Tabla para Excel u hojas de cálculo", title: "Hoja de cálculo" },
      { key: "docx", l: "DOCX", desc: "Documento de Word, listo para editar", title: "Documento de Word" },
    ],
  },
  h1: ["Transcribe vídeo\ny audio ", "a texto", "."],
  sub: "Suelta un vídeo o un audio y obtén la transcripción en minutos. Whisper funciona en tu navegador, así que el archivo no sale de este dispositivo.",
  accept: "audio/*,video/*",
  formats: "MP4 · MOV · MKV · WEBM · MP3 · WAV · M4A · FLAC · OGG · sin límite de duración",
  drop: "Suelta aquí un vídeo o un audio",
  dropMobile: "Elige un vídeo o un audio",
  cta: "Transcribir",
  ctaIdleTitle: "Elige un archivo para empezar",
  opts: [...WHISPER_OPTS, { kind: "tog", key: "timestamps", label: "Marcas de tiempo", def: true }],
  quick: { opt: "quality", items: whisperQuick("audio") },
  facts: ["Sin límite de duración", "100 % gratis", "Sin registro", "No sale de tu equipo"],
  how: [
    ["Elige un archivo", "Vídeo o audio de cualquier duración, leído directamente de tu disco."],
    ["Whisper lo transcribe", "El modelo de voz funciona en tu navegador, así que no se sube nada."],
    ["Copia o descarga", "Llévate el texto en TXT, SRT, VTT, JSON, CSV o DOCX."],
  ],
  faqs: WHISPER_FAQS("archivo"),
  msg: {
    idle: ["Suelta un archivo, yo tomo nota.", "Detecto el idioma yo solo.", "Tu archivo no sale de aquí.", "Sin límite de duración."],
    prep: ["Afinando el oído…", "Preparando el cuaderno…", "Desempolvando el modelo de voz…"],
    proc: ["Escuchando con atención…", "Apuntando cada palabra.", "Va a buen ritmo.", "Ni una coma se me escapa."],
    slow: SLOW,
    fin: ["Poniendo los puntos sobre las íes.", "Ordenando las marcas de tiempo.", "Casi está."],
    done: (d) => ["¡Listo! Todo apuntado.", `${wordCount(d.segs)} palabras, ni una menos.`, "Descárgalo en el formato que quieras."],
    error: (e) =>
      e.code === "LOAD_FAILED" ? ["Vaya, se cortó la conexión.", "Lo descargado no se pierde.", "¿Lo intentamos otra vez?"] : e.code === "NO_SPEECH_DETECTED" ? ["Aquí no habla nadie.", "Solo oigo música."] : ["¿Lo intentamos otra vez?"],
  },
  note: {
    idle: "La primera vez que usas una calidad se descarga su modelo de voz y queda guardado para la próxima.",
    processing: PROC_NOTE,
    result: "La transcripción se conserva si recargas; descárgala para guardarla.",
    error: "No se ha enviado nada a ningún servidor. Lo que se llegó a descargar del modelo sigue guardado en este navegador.",
  },
  pend: ["Leer y preparar", "Transcribir", "Tiempos y formatos"],
  readLabel: "Leyendo el audio",
  procLabel: "Transcribiendo…",
  progressAria: "Progreso de la transcripción",
  viewResult: "Ver la transcripción",
  procSub: (v) => `${fragDone(v)} de ${fragTotal(v.info)} fragmentos`,
  runProc: (v) => `Transcribiendo el fragmento ${Math.min(fragTotal(v.info), fragDone(v) + 1)} de ${fragTotal(v.info)}`,
  finSub: "Creando formatos",
  runFin: "Preparando los formatos de descarga",
  procMeta: (v) => whisperMeta(v),
  counters: (v) => [
    { l: "Audio transcrito", v: minSec(v.doneSeconds), u: ` / ${minSec(v.job.outSeconds)}` },
    { l: "Fragmentos", v: String(fragDone(v)), u: ` / ${fragTotal(v.info)}` },
    { l: "Palabras", v: String(wordCount(v.segs)), u: "" },
    { l: "Velocidad", v: v.speed ? `×${dec(v.speed)}` : "—", u: v.speed ? " el audio" : "" },
  ],
  selection: () => [0, 1],
  doneShort: (d) => `${wordCount(d.segs)} palabras`,
  opening: "abriendo la transcripción…",
  tabTitle: { run: "Transcribiendo", fin: "Lista", done: "Transcripción lista" },
  dir: "transcriptor",
  log: {
    start: "Transcribiendo con Whisper dentro de tu navegador",
    done: (d) => `Transcripción lista: ${wordCount(d.segs)} palabras en ${minSec(d.elapsed)}`,
  },
  doneTitle: "Transcripción lista.",
  again: "Transcribir otro archivo",
  doneMeta: (d) => `${d.info.name} · ${minSec(d.job.outSeconds)} de audio · ${wordCount(d.segs)} palabras · ${langLabel(d.values, d.lang)}`,
  downloads: () => [],
  errTitle: "No hemos podido transcribir el archivo.",
  errRead: "Lectura del audio",
  errors: whisperErrors("el archivo", "Probar con otro archivo", [
    "Comprueba que la grabación tenga voz y se oiga en tu reproductor.",
    "Si la voz suena baja bajo la música, prueba con la calidad Máxima.",
    "Si el idioma detectado no es el correcto, elígelo a mano.",
  ]),
  job: whisperJob("txt"),
  demo: {
    info: { name: "cuaderno-de-campo-ep12.mp3", size: 1_400_000, duration: 58.03, ext: "mp3" },
    values: { lang: 0, quality: 1, timestamps: true },
    err: "LOAD_FAILED",
  },
};

export const TOOL_PAGES: Record<ToolId, ToolPage> = {
  transcribe: TRANSCRIBE,
  subtitles: SUBTITLES,
  "video-to-mp3": VIDEO_TO_MP3,
  "audio-converter": AUDIO_CONVERTER,
  "audio-cutter": AUDIO_CUTTER,
  "video-compressor": VIDEO_COMPRESSOR,
};
