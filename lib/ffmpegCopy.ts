import type { Locale } from "./i18n";

const en = {
  dropTitle: "Drop a file here",
  dropOr: "or",
  choose: "Choose a file",
  badFile: (name: string) => `“${name}” is not a supported audio or video file.`,
  needFile: "Choose a file first.",
  format: "Format",
  bitrate: "Quality (kbps)",
  start: "Start (seconds)",
  end: "End (seconds)",
  crf: "Quality",
  crfHigh: "High (larger file)",
  crfMid: "Balanced",
  crfLow: "Small file",
  height: "Resolution",
  heightKeep: "Keep original",
  run: "Convert",
  runCut: "Cut",
  runCompress: "Compress",
  working: "Working in your browser…",
  loadingCore: "Loading the engine (first time only)…",
  cancel: "Cancel",
  done: "Done",
  download: "Download",
  another: "Start over",
  size: "Size",
  notSmaller: "The result is not smaller than the original; keep the original.",
  notSmallerDetail: "This video was already well compressed. If you need it smaller, try a lower resolution.",
  errTitle: "Something went wrong",
  errText: "We couldn’t process this file. Try another format or a smaller file.",
  badRange: "The end must be after the start.",
  privacy: "Your file never leaves your device.",
};

export type FfmpegCopy = typeof en;

const es: FfmpegCopy = {
  dropTitle: "Suelta aquí un archivo",
  dropOr: "o",
  choose: "Elegir archivo",
  badFile: (name: string) => `«${name}» no es un audio o vídeo compatible.`,
  needFile: "Elige primero un archivo.",
  format: "Formato",
  bitrate: "Calidad (kbps)",
  start: "Inicio (segundos)",
  end: "Fin (segundos)",
  crf: "Calidad",
  crfHigh: "Alta (archivo mayor)",
  crfMid: "Equilibrada",
  crfLow: "Archivo pequeño",
  height: "Resolución",
  heightKeep: "Mantener original",
  run: "Convertir",
  runCut: "Cortar",
  runCompress: "Comprimir",
  working: "Trabajando en tu navegador…",
  loadingCore: "Cargando el motor (solo la primera vez)…",
  cancel: "Cancelar",
  done: "Listo",
  download: "Descargar",
  another: "Empezar de nuevo",
  size: "Tamaño",
  notSmaller: "El resultado no es más pequeño que el original; conserva el original.",
  notSmallerDetail: "Este vídeo ya estaba bien comprimido. Si necesitas que ocupe menos, prueba con una resolución menor.",
  errTitle: "Algo ha fallado",
  errText: "No se ha podido procesar este archivo. Prueba otro formato o un archivo más pequeño.",
  badRange: "El final debe ser posterior al inicio.",
  privacy: "Tu archivo no sale de tu dispositivo.",
};

export const FFMPEG_COPY: Record<Locale, FfmpegCopy> = { en, es };

type Step = { title: string; text: string };
export type ToolHow = { lead: string; steps: Step[] };
type Mode = "video-to-mp3" | "audio-converter" | "audio-cutter" | "video-compressor";

const leadEn = "Ads on this page keep FreeCrow free. Your file is never uploaded, so there is nothing for us to store.";
const leadEs = "Los anuncios de esta página mantienen FreeCrow gratis. Tu archivo nunca se sube, así que no tenemos nada que guardar.";

export const SKIP: Record<Locale, string> = { en: "Skip to the tool", es: "Ir a la herramienta" };

export const TOOL_HOW: Record<Mode, Record<Locale, ToolHow>> = {
  "video-to-mp3": {
    en: { lead: leadEn, steps: [
      { title: "Drop your video", text: "Any video file, any length. It stays on your device." },
      { title: "Pick the quality", text: "Choose the MP3 bitrate. 192 kbps is a good balance." },
      { title: "Download your MP3", text: "Your browser extracts the audio and you save the file." },
    ] },
    es: { lead: leadEs, steps: [
      { title: "Suelta tu vídeo", text: "Cualquier vídeo, de cualquier duración. No sale de tu dispositivo." },
      { title: "Elige la calidad", text: "Elige el bitrate del MP3. 192 kbps es un buen equilibrio." },
      { title: "Descarga tu MP3", text: "Tu navegador extrae el audio y tú guardas el archivo." },
    ] },
  },
  "audio-converter": {
    en: { lead: leadEn, steps: [
      { title: "Drop your audio", text: "MP3, WAV, M4A, OGG, FLAC… whatever you have." },
      { title: "Choose the format", text: "Pick the output format and, if it applies, the quality." },
      { title: "Download the result", text: "The conversion runs in your browser and you save the new file." },
    ] },
    es: { lead: leadEs, steps: [
      { title: "Suelta tu audio", text: "MP3, WAV, M4A, OGG, FLAC… lo que tengas." },
      { title: "Elige el formato", text: "Elige el formato de salida y, si procede, la calidad." },
      { title: "Descarga el resultado", text: "La conversión se hace en tu navegador y guardas el archivo nuevo." },
    ] },
  },
  "audio-cutter": {
    en: { lead: leadEn, steps: [
      { title: "Drop your audio", text: "Any audio file. It stays on your device." },
      { title: "Set start and end", text: "Type the seconds where the cut begins and ends." },
      { title: "Download the clip", text: "Your browser cuts it and you save the piece." },
    ] },
    es: { lead: leadEs, steps: [
      { title: "Suelta tu audio", text: "Cualquier archivo de audio. No sale de tu dispositivo." },
      { title: "Marca inicio y fin", text: "Escribe los segundos donde empieza y acaba el corte." },
      { title: "Descarga el fragmento", text: "Tu navegador lo corta y tú guardas la pieza." },
    ] },
  },
  "video-compressor": {
    en: { lead: leadEn, steps: [
      { title: "Drop your video", text: "Any video file. It stays on your device." },
      { title: "Choose size and quality", text: "Pick the quality and, if you want, a smaller resolution." },
      { title: "Download the smaller file", text: "Your browser compresses it and you save the result." },
    ] },
    es: { lead: leadEs, steps: [
      { title: "Suelta tu vídeo", text: "Cualquier vídeo. No sale de tu dispositivo." },
      { title: "Elige tamaño y calidad", text: "Elige la calidad y, si quieres, una resolución menor." },
      { title: "Descarga el archivo más pequeño", text: "Tu navegador lo comprime y tú guardas el resultado." },
    ] },
  },
};

export const TOOL_META: Record<Mode, { title: string; description: string }> = {
  "video-to-mp3": { title: "Video to MP3 — free, in your browser | FreeCrow", description: "Extract the audio from any video as MP3. Free, no sign-up, and your file never leaves your device." },
  "audio-converter": { title: "Audio converter — MP3, WAV, OGG, M4A | FreeCrow", description: "Convert audio between MP3, WAV, OGG, FLAC and M4A. Free, no sign-up, runs in your browser." },
  "audio-cutter": { title: "Audio cutter — trim audio online | FreeCrow", description: "Cut and trim audio files for free. No sign-up, and your file never leaves your device." },
  "video-compressor": { title: "Video compressor — smaller files | FreeCrow", description: "Compress videos for free in your browser. No sign-up, no uploads, no limits." },
};

export const SUBTITLES_HOW: Record<Locale, ToolHow> = {
  en: { lead: leadEn, steps: [
    { title: "Drop your video or audio", text: "Any file, any length. It stays on your device." },
    { title: "Let it transcribe", text: "Whisper runs in your browser and detects the language." },
    { title: "Download SRT or VTT", text: "Save the subtitles and use them in any video player or editor." },
  ] },
  es: { lead: leadEs, steps: [
    { title: "Suelta tu vídeo o audio", text: "Cualquier archivo, de cualquier duración. No sale de tu dispositivo." },
    { title: "Deja que transcriba", text: "Whisper se ejecuta en tu navegador y detecta el idioma." },
    { title: "Descarga SRT o VTT", text: "Guarda los subtítulos y úsalos en cualquier reproductor o editor." },
  ] },
};
