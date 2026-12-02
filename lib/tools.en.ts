import type { Locale } from "./i18n";
import { audioArgs, compressArgs, mp3Args, outputName, trimArgs, trimExt, type AudioFormat, type TrimFormat } from "./ffmpegArgs";
import { clockDecEn as clockDec, decEn as dec, formatSizeEn as size, minSec } from "./media";
import {
  TOOL_PAGES, WHISPER_QUAL, errorLabel, NOT_SMALLER, WHISPER_LANGS, errInfo, isTruncated, wordCount, fragDone, fragTotal,
  type ErrInfo, type ErrorCode, type ErrView, type FileInfo, type Job, type OptDef, type OptValues, type ToolId, type ToolPage,
} from "./tools";

const total = (info: FileInfo) => (Number.isFinite(info.duration) && info.duration > 0 ? info.duration : 0);
const pctDelta = (from: number, to: number) => {
  if (!(from > 0)) return "—";
  const p = Math.round((1 - to / from) * 100);
  return p >= 0 ? `−${p}%` : `+${-p}%`;
};
const less = (a: number, b: number) => Math.round((1 - b / Math.max(1, a)) * 100);
const ffName = (info: FileInfo, ext: string, suffix = "") => outputName(info.name, ext, suffix);

const SLOW = ["Taking it slow, but not stopping.", "Still going, hang tight.", "Be patient: it keeps moving."];
const PROC_NOTE = "The percentage also shows in the tab title. If you reload, it resumes on its own with the same file.";
const FACTS = ["100% free", "No sign-up", "No watermark", "Never leaves your device"];
const FREE_FAQ: [string, string] = ["Is it really free?", "Yes. No trials, no credits, no watermark and no paid plan. The ads on this page pay for hosting."];
const UPLOAD_FAQ: [string, string] = ["Are my files uploaded?", "No. The file is read and processed inside your browser tab. You can check it in your browser's network tab."];
const MOBILE_FAQ: [string, string] = ["Does it work on mobile?", "Yes, on recent phones. For long files, a computer is much faster."];
const OPEN_FAQ: [string, string] = ["Is the code open source?", "The technical code of each tool is, so anyone can check that nothing leaves your device. The interface and the brand are not."];
const FFMPEG_FAQS = (limit: string): [string, string][] => [
  FREE_FAQ,
  UPLOAD_FAQ,
  OPEN_FAQ,
  ["Is there a length limit?", limit],
  ["Why is the first run slower?", "Your browser downloads the audio and video processor once (about 31 MB) and keeps it in cache."],
  MOBILE_FAQ,
];

const LOAD_ERR: ErrInfo = {
  desc: () => "The audio and video processor could not be downloaded. It is only needed the first time.",
  tips: ["Check your connection and try again.", "If you use a strict blocker, allow files from freecrow.com."],
  retry: "Try again",
  again: true,
};
const MEM_TIPS = ["Close other tabs or heavy programs and try again.", "With very long files, a computer works better than a phone."];
const NOT_MEDIA = (kind: string, formats: string): ErrInfo => ({
  desc: () => `This file is not ${kind}. Choose ${formats}.`,
  tips: ["Check that the file is audio or video, not a document or an image."],
});
const trunc = (e: ErrView, what: string, ok: string) =>
  isTruncated(e) && e.readSeconds != null
    ? `The ${what} looks incomplete or damaged: it cuts off at ${minSec(e.readSeconds)}, although it should last ${minSec(e.info.duration)}.`
    : ok;

const range = (v: OptValues) => ({ start: Number(v.start) || 0, end: Number(v.end) || 0 });
const fadeShort = (v: OptValues) => (v.fadeIn && v.fadeOut ? " · with fades" : v.fadeIn ? " · with fade-in" : v.fadeOut ? " · with fade-out" : "");
const fadeLong = (v: OptValues) => (v.fadeIn && v.fadeOut ? "with fade-in and fade-out" : v.fadeIn ? "with fade-in" : v.fadeOut ? "with fade-out" : "no fades");
const AUDIO_TIPS = ["If you downloaded it, download it again in full.", "Open it in your player to check that it plays all the way through."];
const CUT_FORMATS: TrimFormat[] = ["original", "mp3", "wav"];

const AUDIO_CUTTER_EN: ToolPage = {
  ...TOOL_PAGES["audio-cutter"],
  h1: ["Cut and ", "trim", "\naudio files."],
  sub: "Trim a clip to the exact second. Free, no sign-up, processed on your device.",
  formats: "MP3 · WAV · M4A · FLAC · OGG · no length limit",
  drop: "Drop an audio file here",
  dropMobile: "Choose an audio file",
  cta: "Cut",
  ctaIdleTitle: "Choose an audio file to start",
  opts: [
    { kind: "time", key: "start", label: "Start", edge: "start" },
    { kind: "time", key: "end", label: "End", edge: "end" },
    { kind: "tog", key: "fadeIn", label: "Fade in", def: true },
    { kind: "tog", key: "fadeOut", label: "Fade out", def: true },
    { kind: "seg", key: "format", label: "Format", items: ["Original", "MP3", "WAV"], def: 0 },
  ],
  quick: {
    opt: "format",
    items: [
      ["Same format", "Original: the clip comes out in the same format as the file."],
      ["Small size", "MP3: plays on any player."],
      ["Lossless", "WAV: uncompressed, to keep editing the clip."],
    ],
  },
  facts: FACTS,
  how: [
    ["Choose an audio file", "Audio of any length, read straight from your disk."],
    ["Mark the start and the end", "Pick the section to the exact second; the cut happens in your browser."],
    ["Download the clip", "Take just that piece, with fades if you want them."],
  ],
  faqs: [
    FREE_FAQ, UPLOAD_FAQ, OPEN_FAQ,
    ["Is there a length limit?", "No. Speed depends on your device and the length of the file."],
    ["Why is the first run slower?", "Your browser downloads the audio and video processor once (about 31 MB) and keeps it in cache."],
    MOBILE_FAQ,
  ],
  msg: {
    idle: ["Drop an audio file, I'll trim it.", "To the exact second.", "Your audio never leaves here.", "With fades, if you like."],
    prep: ["Opening the audio…", "Finding the section…"],
    proc: ["Cutting carefully…", "Smoothing the edges.", "Going at a good pace."],
    slow: SLOW,
    fin: ["Saving the clip.", "Almost there."],
    done: (d) => ["Done! Clip ready.", `Exactly ${dec(d.job.outSeconds)} seconds.`, "Download it whenever you like."],
    error: (e) =>
      isTruncated(e) && e.readSeconds != null
        ? ["This audio is incomplete.", `It cuts off at ${minSec(e.readSeconds)}.`, "Shall we try another file?"]
        : ["Shall we try another file?"],
  },
  note: {
    idle: "The first time, the audio processor (31 MB) is downloaded and kept for next time.",
    processing: PROC_NOTE,
    result: "The clip is kept if you reload; download it to save it.",
    error: "Nothing was sent to any server. The audio was analyzed in this browser.",
  },
  pend: ["Read the audio", "Cut", "Save the clip"],
  readLabel: "Reading the audio",
  procLabel: "Cutting…",
  progressAria: "Cutting progress",
  viewResult: "View the clip",
  procSub: (v) => `${dec(v.doneSeconds)} of ${dec(v.job.outSeconds)} s`,
  runProc: (v) => {
    const r = range(v.values);
    return `Cutting from ${clockDec(r.start)} to ${clockDec(r.end)} · ${dec(v.doneSeconds)} of ${dec(v.job.outSeconds)} s`;
  },
  finSub: "Saving the clip",
  runFin: "Saving the clip",
  procMeta: (v) => {
    const r = range(v);
    return ` · from ${clockDec(r.start)} to ${clockDec(r.end)}${fadeShort(v)}`;
  },
  counters: (v) => {
    const r = range(v.values);
    return [
      { l: "Clip", v: dec(v.doneSeconds), u: ` / ${dec(v.job.outSeconds)} s` },
      { l: "Start", v: clockDec(r.start), u: "" },
      { l: "End", v: clockDec(r.end), u: "" },
      { l: "Speed", v: v.speed ? `×${dec(v.speed)}` : "—", u: v.speed ? " realtime" : "" },
    ];
  },
  doneShort: (d) => `${dec(d.job.outSeconds)} s clip`,
  opening: "opening the clip…",
  tabTitle: { run: "Cutting", fin: "Done", done: "Clip ready" },
  dir: "audio-cutter",
  log: {
    start: "Cutting the section and smoothing the fade-in and fade-out",
    done: (d) => `Clip ready: ${d.job.outName} · ${size(d.outSize)} in ${minSec(d.elapsed)}`,
  },
  doneTitle: "Clip ready.",
  again: "Cut another audio file",
  doneMeta: (d) => `${d.job.outName} · ${dec(d.job.outSeconds)} s · ${fadeLong(d.values)}`,
  cmp: (d) => {
    const r = range(d.values);
    return {
      delta: `${dec(d.job.outSeconds)} s`,
      rows: [
        { label: "Original", size: minSec(d.info.duration), name: d.info.name, detail: `${d.info.ext.toUpperCase()} · ${size(d.info.size)}`, value: d.info.duration },
        { label: "Clip", size: clockDec(d.job.outSeconds, false), name: d.job.outName, detail: `${clockDec(r.start)} → ${clockDec(r.end)} · ${size(d.outSize)}`, value: d.job.outSeconds },
      ],
    };
  },
  downloads: (d) => {
    const ext = d.job.outName.split(".").pop()?.toUpperCase() ?? "";
    return [{ l: ext, desc: `${d.job.outName} · ${size(d.outSize)}`, title: `Download ${ext}` }];
  },
  errTitle: "We couldn't read the audio.",
  errRead: "Reading the audio",
  errors: {
    DECODE_FAILED: { desc: (e) => trunc(e, "file", "The file looks incomplete or damaged, or uses a format the browser can't read."), tips: AUDIO_TIPS },
    UNSUPPORTED_FORMAT: { desc: () => "This file is not audio. Choose an MP3, WAV, M4A, FLAC or OGG.", tips: ["Check that the file is audio, not a document or an image."] },
    LOAD_FAILED: { desc: () => "The audio processor could not be downloaded. It is only needed the first time.", tips: ["Check your connection and try again.", "If you use a strict blocker, allow files from freecrow.com."] },
    OUT_OF_MEMORY: { desc: () => "Your browser ran out of memory while cutting the audio.", tips: MEM_TIPS },
    FFMPEG_FAILED: { desc: () => "The audio processor stopped before finishing the clip.", tips: AUDIO_TIPS },
  },
  job: (info, v) => {
    const r = range(v);
    if (!(r.end > r.start) || r.start < 0) return null;
    const ext = trimExt(info.name, CUT_FORMATS[Number(v.format)] ?? "original");
    return {
      outName: ffName(info, ext, "-trimmed"),
      outSeconds: r.end - r.start,
      inputOffset: r.start,
      args: (i, o) => trimArgs(i, o, ext, { ...r, fadeIn: !!v.fadeIn, fadeOut: !!v.fadeOut }),
    };
  },
  demo: { ...TOOL_PAGES["audio-cutter"].demo, info: { name: "summer-song.mp3", size: 7_800_000, duration: 204.07, ext: "mp3" } },
};

const MP3_KBPS = [128, 192, 320];
const VIDEO_TIPS = ["Check that the video plays sound in your player.", "Some screen recordings save the audio in a separate file."];

const VIDEO_TO_MP3_EN: ToolPage = {
  ...TOOL_PAGES["video-to-mp3"],
  speedWord: "play it",
  h1: ["Extract the ", "audio", "\nfrom a video as MP3."],
  sub: "Extract the audio from any video. Free, no sign-up, processed on your device.",
  formats: "MP4 · MOV · MKV · WEBM · AVI · FLV · no length limit",
  drop: "Drop a video here",
  dropMobile: "Choose a video",
  cta: "Extract MP3",
  ctaIdleTitle: "Choose a video to start",
  opts: [
    { kind: "seg", key: "quality", label: "MP3 quality", items: ["128 kbps", "192 kbps", "320 kbps"], def: 1 },
    { kind: "tog", key: "normalize", label: "Normalize volume", def: false },
  ],
  quick: {
    opt: "quality",
    items: [
      ["≈ 1 MB per minute", "128 kbps: a light file, enough for speech, lectures and podcasts."],
      ["≈ 1.4 MB per minute", "192 kbps: a good balance of size and quality for almost anything."],
      ["≈ 2.4 MB per minute", "320 kbps: the best MP3 quality, made for music. The file is larger."],
    ],
  },
  facts: FACTS,
  how: [
    ["Choose a video", "Video of any length, read straight from your disk."],
    ["FreeCrow extracts the audio", "The video is processed in your browser, so nothing is uploaded."],
    ["Download the MP3", "Take the sound ready to listen to or edit."],
  ],
  faqs: FFMPEG_FAQS("No. Speed depends on your device and the chosen quality."),
  msg: {
    idle: ["Drop a video, I'll pull the audio.", "Your video never leaves here.", "No watermark.", "MP3 ready in a moment."],
    prep: ["Opening the video…", "Tuning my ear…", "Getting the tools ready…"],
    proc: ["Separating the sound…", "Going at a good pace.", "Not a second escapes me."],
    slow: SLOW,
    fin: ["Saving the MP3.", "Almost there."],
    done: (d) => ["Done! Your MP3 is ready.", `It's ${Math.max(0, less(d.info.size, d.outSize))}% smaller than the video.`, "Download it whenever you like."],
    error: (e) => (e.code === "NO_AUDIO_TRACK" ? ["Nothing sounds here.", "This video is silent.", "Shall we try another video?"] : ["Shall we try another video?"]),
  },
  note: {
    idle: "The first time, the video processor (31 MB) is downloaded and kept for next time.",
    processing: PROC_NOTE,
    result: "The MP3 is kept if you reload; download it to save it.",
    error: "Nothing was sent to any server. The whole video was analyzed in this browser.",
  },
  pend: ["Read the video", "Extract the audio", "Save the MP3"],
  readLabel: "Reading the video",
  procLabel: "Extracting the audio…",
  progressAria: "Extraction progress",
  viewResult: "View the MP3",
  procSub: (v) => `${minSec(v.doneSeconds)} of ${minSec(v.job.outSeconds)}`,
  runProc: (v) => `Extracting the audio · ${minSec(v.doneSeconds)} of ${minSec(v.job.outSeconds)}`,
  finSub: "Saving the MP3",
  runFin: "Checking the MP3",
  procMeta: (v) => ` · MP3 at ${MP3_KBPS[Number(v.quality)] ?? 192} kbps${v.normalize ? " · volume normalized" : ""}`,
  counters: (v) => {
    const kbps = MP3_KBPS[Number(v.values.quality)] ?? 192;
    return [
      { l: "Video read", v: minSec(v.doneSeconds), u: ` / ${minSec(v.job.outSeconds)}` },
      { l: "Audio extracted", v: dec((kbps * 1000 * v.doneSeconds) / 8 / 1e6), u: " MB" },
      { l: "Quality", v: String(kbps), u: " kbps" },
      { l: "Speed", v: v.speed ? `×${dec(v.speed)}` : "—", u: v.speed ? " realtime" : "" },
    ];
  },
  doneShort: (d) => `${size(d.outSize)} MP3`,
  opening: "opening the MP3…",
  tabTitle: { run: "Extracting", fin: "Done", done: "MP3 ready" },
  dir: "video-to-mp3",
  log: {
    start: "Separating the sound and saving it as MP3",
    done: (d) => `MP3 ready: ${d.job.outName} · ${size(d.outSize)} in ${minSec(d.elapsed)}`,
  },
  doneTitle: "Your MP3 is ready.",
  again: "Extract from another video",
  doneMeta: (d) => `${d.job.outName} · ${minSec(d.job.outSeconds)} · ${MP3_KBPS[Number(d.values.quality)] ?? 192} kbps`,
  cmp: (d) => ({
    delta: pctDelta(d.info.size, d.outSize),
    rows: [
      { label: "Video", size: size(d.info.size), name: d.info.name, detail: d.info.ext.toUpperCase(), value: d.info.size },
      { label: "Audio", size: size(d.outSize), name: d.job.outName, detail: `MP3 · ${MP3_KBPS[Number(d.values.quality)] ?? 192} kbps`, value: d.outSize },
    ],
  }),
  downloads: (d) => [{ l: "MP3", desc: `${d.job.outName} · ${size(d.outSize)}`, title: "Download MP3" }],
  errTitle: "We couldn't extract the audio.",
  errRead: "Reading the video",
  errors: {
    NO_AUDIO_TRACK: {
      title: "This video has no audio track.",
      desc: () => "We read the whole file and it only contains picture. There is no sound to extract.",
      tips: VIDEO_TIPS,
      retry: "Try another video",
      readText: (e) => `${minSec(total(e.info))} of ${minSec(total(e.info))} read · 0 audio tracks`,
      read: "Reading the video",
    },
    DECODE_FAILED: {
      desc: (e) => trunc(e, "video", "The video looks incomplete or damaged, or uses a format the browser can't read."),
      tips: ["If you downloaded it, download it again in full.", ...VIDEO_TIPS],
      retry: "Try another video",
    },
    UNSUPPORTED_FORMAT: NOT_MEDIA("a video", "an MP4, MOV, MKV, WEBM or AVI"),
    LOAD_FAILED: LOAD_ERR,
    OUT_OF_MEMORY: { desc: () => "Your browser ran out of memory while reading the video.", tips: MEM_TIPS, retry: "Try again", again: true },
    FFMPEG_FAILED: { desc: () => "The video processor stopped before finishing the MP3.", tips: VIDEO_TIPS },
  },
  job: (info, v) => ({
    outName: ffName(info, "mp3"),
    outSeconds: total(info),
    inputOffset: 0,
    args: (i, o) => mp3Args(i, o, { bitrate: MP3_KBPS[Number(v.quality)] ?? 192, normalize: !!v.normalize }),
  }),
  demo: { ...TOOL_PAGES["video-to-mp3"].demo, info: { name: "interview-ana-garcia.mp4", size: 86_300_000, duration: 252.36, ext: "mp4" } },
};

const CONV_FORMATS: AudioFormat[] = ["mp3", "wav", "m4a", "flac", "ogg"];
const CONV_KBPS = [128, 192, 256, 320];
const CONV_QUAL = ["Normal", "Good", "High", "Maximum"];
const convOf = (v: OptValues) => {
  const format = CONV_FORMATS[Number(v.format)] ?? "mp3";
  const q = Number(v.quality ?? 2);
  return { format, up: format.toUpperCase(), kbps: CONV_KBPS[q] ?? 256, qual: CONV_QUAL[q] ?? "High", lossless: format === "wav" || format === "flac" };
};

const AUDIO_CONVERTER_EN: ToolPage = {
  ...TOOL_PAGES["audio-converter"],
  speedWord: "play it",
  h1: ["Convert audio\n", "between formats", "."],
  sub: "WAV, MP3, M4A, FLAC, OGG: from one to another. Free, no sign-up, processed on your device.",
  formats: "MP3 · WAV · M4A · FLAC · OGG · AAC · OPUS · no length limit",
  drop: "Drop an audio file here",
  dropMobile: "Choose an audio file",
  cta: "Convert",
  ctaIdleTitle: "Choose an audio file to start",
  opts: [
    { kind: "seg", key: "format", label: "Convert to", items: ["MP3", "WAV", "M4A", "FLAC", "OGG"], def: 0, size: "wide" },
    { kind: "sel", key: "quality", label: "Quality", items: ["Normal · 128 kbps", "Good · 192 kbps", "High · 256 kbps", "Maximum · 320 kbps"], def: 2 },
  ],
  quick: {
    opt: "format",
    items: [
      ["Small size", "MP3: plays on any player and takes little space."],
      ["Lossless", "WAV: uncompressed, ideal for further editing. Takes a lot of space."],
      ["Small size", "M4A: sounds better than an MP3 of the same size. Great for Apple."],
      ["Lossless", "FLAC: the original quality in half the space of a WAV."],
      ["Small size", "OGG: an open format, widely used on the web and in games."],
    ],
  },
  facts: FACTS,
  how: [
    ["Choose an audio file", "Audio of any length, read straight from your disk."],
    ["FreeCrow converts it", "The audio is processed in your browser, so nothing is uploaded."],
    ["Download the new format", "Take the audio as MP3, WAV, M4A, FLAC or OGG."],
  ],
  faqs: FFMPEG_FAQS("No. Speed depends on your device and the chosen quality."),
  msg: {
    idle: ["Drop an audio file, I'll convert it.", "From WAV to MP3, or the other way round.", "Your audio never leaves here.", "No watermark."],
    prep: ["Opening the audio…", "Getting the tools ready…"],
    proc: ["Converting…", "Going at a good pace.", "Without losing detail."],
    slow: SLOW,
    fin: ["Saving the file.", "Almost there."],
    done: (d) => {
      const p = less(d.info.size, d.outSize);
      return ["Done! It's converted.", p > 0 ? `It's ${p}% smaller.` : `Now in ${convOf(d.values).up}.`, "Download it whenever you like."];
    },
    error: () => ["This file is giving me trouble.", "Shall we try another file?"],
  },
  note: {
    idle: "The first time, the audio processor (31 MB) is downloaded and kept for next time.",
    processing: PROC_NOTE,
    result: "The converted file is kept if you reload; download it to save it.",
    error: "Nothing was sent to any server. The file was analyzed in this browser.",
  },
  pend: ["Read the audio", "Convert", "Save the file"],
  readLabel: "Reading the audio",
  procLabel: "Converting…",
  progressAria: "Conversion progress",
  viewResult: "View the result",
  procSub: (v) => `${minSec(v.doneSeconds)} of ${minSec(v.job.outSeconds)}`,
  runProc: (v) => `${v.info.ext.toUpperCase()} to ${convOf(v.values).up} · ${minSec(v.doneSeconds)} of ${minSec(v.job.outSeconds)}`,
  finSub: "Saving the file",
  runFin: "Checking the file",
  procMeta: (v) => {
    const c = convOf(v);
    return ` · to ${c.up}${c.lossless ? " · lossless" : ` · ${c.qual} quality`}`;
  },
  counters: (v) => {
    const c = convOf(v.values);
    return [
      { l: "Audio converted", v: minSec(v.doneSeconds), u: ` / ${minSec(v.job.outSeconds)}` },
      { l: "Size", v: c.lossless ? "—" : dec((c.kbps * 1000 * v.doneSeconds) / 8 / 1e6), u: c.lossless ? "" : " MB" },
      { l: "Format", v: c.up, u: c.lossless ? " · lossless" : ` · ${c.kbps} kbps` },
      { l: "Speed", v: v.speed ? `×${dec(v.speed)}` : "—", u: v.speed ? " realtime" : "" },
    ];
  },
  doneShort: (d) => `${size(d.outSize)} ${convOf(d.values).up}`,
  opening: "opening the result…",
  tabTitle: { run: "Converting", fin: "Done", done: "Conversion ready" },
  dir: "audio-converter",
  log: {
    start: "Converting to the new format",
    done: (d) => `Conversion ready: ${d.job.outName} · ${size(d.outSize)} in ${minSec(d.elapsed)}`,
  },
  doneTitle: "Conversion ready.",
  again: "Convert another audio file",
  doneMeta: (d) => {
    const c = convOf(d.values);
    return `${d.job.outName} · ${d.info.ext.toUpperCase()} to ${c.up} · ${minSec(d.job.outSeconds)}${c.lossless ? "" : ` · ${c.kbps} kbps`}`;
  },
  cmp: (d) => {
    const c = convOf(d.values);
    return {
      delta: pctDelta(d.info.size, d.outSize),
      rows: [
        { label: "Original", size: size(d.info.size), name: d.info.name, detail: d.info.ext.toUpperCase(), value: d.info.size },
        { label: "Result", size: size(d.outSize), name: d.job.outName, detail: c.lossless ? `${c.up} · lossless` : `${c.up} · ${c.kbps} kbps`, value: d.outSize },
      ],
    };
  },
  downloads: (d) => {
    const up = convOf(d.values).up;
    return [{ l: up, desc: `${d.job.outName} · ${size(d.outSize)}`, title: `Download ${up}` }];
  },
  errTitle: "We couldn't convert the audio.",
  errRead: "Reading the audio",
  errors: {
    DECODE_FAILED: {
      title: "This format isn't supported yet.",
      desc: () => "The converter can't read this file: it may be damaged or use an uncommon format, such as the AMR voice notes of some phones.",
      tips: ["We support MP3, WAV, M4A, FLAC, OGG, AAC and OPUS.", "If the recording comes from a phone, export it from the app as M4A."],
    },
    UNSUPPORTED_FORMAT: NOT_MEDIA("audio", "an MP3, WAV, M4A, FLAC or OGG"),
    LOAD_FAILED: LOAD_ERR,
    OUT_OF_MEMORY: { desc: () => "Your browser ran out of memory while converting the audio.", tips: MEM_TIPS, retry: "Try again", again: true },
    FFMPEG_FAILED: { desc: () => "The audio processor stopped before finishing the conversion.", tips: ["We support MP3, WAV, M4A, FLAC, OGG, AAC and OPUS.", "Open it in your player to check that it plays all the way through."] },
  },
  job: (info, v) => {
    const c = convOf(v);
    return {
      outName: ffName(info, c.format, info.ext === c.format ? "-converted" : ""),
      outSeconds: total(info),
      inputOffset: 0,
      args: (i, o) => audioArgs(i, o, { format: c.format, bitrate: c.kbps }),
    };
  },
  demo: { ...TOOL_PAGES["audio-converter"].demo, info: { name: "rehearsal-recording.wav", size: 48_200_000, duration: 276.12, ext: "wav" } },
};

const CRF = [23, 28, 33];
const SAVING = [35, 65, 85];
const HEIGHTS = [0, 1080, 720, 480];
const LEVELS = ["Light", "Balanced", "Strong"];
const RES = ["Original", "1080p", "720p", "480p"];
const COMP_TIPS = ["Close other tabs and try again.", "Choose a lower resolution, for example 1080p or 720p.", "A computer will do better than a phone."];

const VIDEO_COMPRESSOR_EN: ToolPage = {
  ...TOOL_PAGES["video-compressor"],
  speedWord: "watch it",
  h1: ["Reduce the ", "size", "\nof a video."],
  sub: "Slim down heavy videos so you can send them. Free, no sign-up, processed on your device.",
  formats: "MP4 · MOV · MKV · WEBM · AVI · no length limit",
  drop: "Drop a video here",
  dropMobile: "Choose a video",
  cta: "Compress",
  ctaIdleTitle: "Choose a video to start",
  opts: [
    { kind: "seg", key: "level", label: "Compression", items: LEVELS, def: 1 },
    { kind: "sel", key: "res", label: "Resolution", items: RES, def: 0 },
    { kind: "tog", key: "mute", label: "Remove the audio", def: false },
  ],
  quick: {
    opt: "level",
    items: [
      ["≈ 35% smaller", "Light: almost no visible difference from the original."],
      ["≈ 65% smaller", "Balanced: good quality for sending by chat or email."],
      ["≈ 85% smaller", "Strong: the smallest file; fine details suffer."],
    ],
  },
  facts: FACTS,
  how: [
    ["Choose a video", "Video of any length, read straight from your disk."],
    ["FreeCrow compresses it", "The video is processed in your browser, so nothing is uploaded."],
    ["Download the video", "Take a lighter MP4, ready to send."],
  ],
  faqs: [
    ...FFMPEG_FAQS("No. Speed depends on your device and the chosen quality.").slice(0, 5),
    ["Why isn't my compressed video smaller?", "If the original was already well compressed, compressing it again at the same resolution saves no space. In that case we warn you and recommend keeping the original. If you need it smaller, try a lower resolution."],
    MOBILE_FAQ,
  ],
  msg: {
    idle: ["Drop a video, I'll slim it down.", "To send by chat or email.", "Your video never leaves here.", "No watermark."],
    prep: ["Opening the video…", "Getting the tools ready…"],
    proc: ["Squeezing every frame…", "Going at a good pace.", "No visible quality loss."],
    slow: SLOW,
    fin: ["Saving the video.", "Almost there."],
    done: (d) =>
      d.outSize >= d.info.size
        ? ["This one was already well compressed.", "Keep the original."]
        : ["Done! A lighter video.", `It's ${less(d.info.size, d.outSize)}% smaller.`, "Download it whenever you like."],
    error: (e) => (e.code === "OUT_OF_MEMORY" ? ["I ran out of memory.", "This video is huge.", "Shall we try a lower resolution?"] : ["Shall we try another video?"]),
  },
  note: {
    idle: "The first time, the video processor (31 MB) is downloaded and kept for next time.",
    processing: PROC_NOTE,
    result: "The compressed video is kept if you reload; download it to save it.",
    error: "Nothing was sent to any server. The video was processed in this browser.",
  },
  pend: ["Read the video", "Compress", "Save the video"],
  readLabel: "Reading the video",
  procLabel: "Compressing…",
  progressAria: "Compression progress",
  viewResult: "View the result",
  procSub: (v) => `${minSec(v.doneSeconds)} of ${minSec(v.job.outSeconds)}`,
  runProc: (v) => `Compressing the video · ${minSec(v.doneSeconds)} of ${minSec(v.job.outSeconds)}`,
  finSub: "Saving the video",
  runFin: "Preparing the video to play instantly",
  procMeta: (v) => ` · ${RES[Number(v.res)] ?? "Original"} · ${(LEVELS[Number(v.level)] ?? "Balanced").toLowerCase()} compression${v.mute ? " · no audio" : ""}`,
  counters: (v) => {
    const saving = SAVING[Number(v.values.level)] ?? 65;
    const ratio = v.job.outSeconds > 0 ? v.doneSeconds / v.job.outSeconds : 0;
    return [
      { l: "Video compressed", v: minSec(v.doneSeconds), u: ` / ${minSec(v.job.outSeconds)}` },
      { l: "Size", v: dec((v.info.size * (1 - saving / 100) * ratio) / 1e6), u: " MB" },
      { l: "Expected savings", v: `−${saving}`, u: "%" },
      { l: "Speed", v: v.speed ? `×${dec(v.speed)}` : "—", u: v.speed ? " realtime" : "" },
    ];
  },
  doneShort: (d) => `${size(d.outSize)} video`,
  opening: "opening the result…",
  tabTitle: { run: "Compressing", fin: "Done", done: "Video compressed" },
  dir: "video-compressor",
  log: {
    start: "Compressing the video frame by frame",
    done: (d) => `Video compressed: ${d.job.outName} · ${size(d.outSize)} in ${minSec(d.elapsed)} (${pctDelta(d.info.size, d.outSize)})`,
  },
  doneTitle: "Video compressed.",
  again: "Compress another video",
  doneMeta: (d) => `${d.job.outName} · ${minSec(d.job.outSeconds)} · ${RES[Number(d.values.res)] ?? "Original"} · ${(LEVELS[Number(d.values.level)] ?? "Balanced").toLowerCase()} compression`,
  cmp: (d) => ({
    delta: pctDelta(d.info.size, d.outSize),
    rows: [
      { label: "Original", size: size(d.info.size), name: d.info.name, detail: d.info.ext.toUpperCase(), value: d.info.size },
      { label: "Result", size: size(d.outSize), name: d.job.outName, detail: `MP4 · ${RES[Number(d.values.res)] ?? "Original"}`, value: d.outSize },
    ],
  }),
  downloads: (d) => [{ l: "MP4", desc: `${d.job.outName} · ${size(d.outSize)}`, title: "Download video" }],
  errTitle: "We couldn't compress the video.",
  errRead: "Compression",
  errors: {
    OUT_OF_MEMORY: {
      title: "The browser ran out of memory.",
      desc: () => "This video needs more memory than the browser can use in this tab. It stopped without leaving half-written files.",
      tips: COMP_TIPS,
      retry: "Try again",
      again: true,
      readText: (e) => `${minSec(e.readSeconds ?? 0)} of ${minSec(total(e.info))} compressed · stopped with no half-written files`,
    },
    DECODE_FAILED: {
      desc: (e) => trunc(e, "video", "The video looks incomplete or damaged, or uses a format the browser can't read."),
      tips: ["If you downloaded it, download it again in full.", "Open it in your player to check that it plays all the way through."],
      retry: "Try another video",
    },
    UNSUPPORTED_FORMAT: NOT_MEDIA("a video", "an MP4, MOV, MKV, WEBM or AVI"),
    LOAD_FAILED: LOAD_ERR,
    FFMPEG_FAILED: { desc: () => "The video processor stopped before finishing the compression.", tips: COMP_TIPS, retry: "Try again", again: true },
  },
  job: (info, v) => ({
    outName: ffName(info, "mp4", "-compressed"),
    outSeconds: total(info),
    inputOffset: 0,
    args: (i, o) => compressArgs(i, o, { crf: CRF[Number(v.level)] ?? 28, height: HEIGHTS[Number(v.res)] ?? 0, mute: !!v.mute }),
  }),
  demo: { ...TOOL_PAGES["video-compressor"].demo, info: { name: "lucia-birthday.mov", size: 18_400_000, duration: 106.2, ext: "mov" } },
};

export const WHISPER_LANGS_EN = ["Detect automatically", "English", "Spanish", "French", "German", "Italian", "Portuguese", "Dutch", "Polish", "Japanese", "Catalan", "Galician", "Basque", "Chinese", "Arabic", "Russian"];
export const WHISPER_QUAL_EN = [
  { l: "Fast", mb: 40, perHour: "≈6 min", note: "for voice notes and drafts." },
  { l: "Balanced", mb: 150, perHour: "≈15 min", note: "good accuracy for most recordings." },
  { l: "Maximum", mb: 480, perHour: "≈40 min", note: "slower, but better with noise, music or strong accents." },
];
const LANG_NAME_EN: Record<string, string> = {
  en: "English", es: "Spanish", fr: "French", de: "German", it: "Italian", pt: "Portuguese", nl: "Dutch", pl: "Polish",
  sv: "Swedish", ja: "Japanese", ca: "Catalan", gl: "Galician", eu: "Basque", zh: "Chinese", ar: "Arabic", ru: "Russian",
};
export const whisperLangs = (locale: Locale) => (locale === "es" ? WHISPER_LANGS : WHISPER_LANGS_EN);
export const whisperQual = (locale: Locale) => (locale === "es" ? WHISPER_QUAL : WHISPER_QUAL_EN);
export const langLabelFor = (values: OptValues, detected: string | null | undefined, locale: Locale) => {
  if (locale === "es") return null;
  const i = Number(values.lang) || 0;
  if (i > 0) return WHISPER_LANGS_EN[i] ?? "";
  return detected ? `${LANG_NAME_EN[detected] ?? detected} (detected)` : "automatic language";
};

const whisperMeta = (v: OptValues, extra = "") => ` · ${WHISPER_QUAL_EN[Number(v.quality)]?.l ?? "Balanced"} quality${extra} · ${langLabelFor(v, null, "en")}`;
const WHISPER_FAQS = (unit: string): [string, string][] => [
  FREE_FAQ,
  UPLOAD_FAQ,
  ["Is the code open source?", "The technical code of each tool is, so anyone can check that nothing leaves your device. The interface and the brand are not. The speech model, Whisper, is published by OpenAI under the MIT license."],
  ["Which languages does it support?", "Whisper supports 99 languages and detects the spoken one automatically. You can also choose it yourself."],
  ["Is there a length limit?", `No. Speed depends on your device, the length of the ${unit} and the chosen quality.`],
  ["Why is the first run slower?", "Your browser downloads the speech model once (40 to 480 MB depending on quality) and keeps it in cache."],
  MOBILE_FAQ,
];
const WHISPER_OPTS: OptDef[] = [
  { kind: "sel", key: "lang", label: "Audio language", items: WHISPER_LANGS_EN, def: 0, icon: "/art/i-globe-ink.svg" },
  { kind: "seg", key: "quality", label: "Quality", items: WHISPER_QUAL_EN.map((q) => q.l), def: 1 },
];
const whisperQuick = (unit: string): [string, string][] =>
  WHISPER_QUAL_EN.map((q) => [`One-time download · ${q.mb} MB`, `${q.l}: a ${q.mb} MB model, ${q.note} Takes ${q.perHour} per hour of ${unit} on a recent laptop.`]);
const MODEL_ERR: ErrInfo = {
  title: "The speech model couldn't be downloaded.",
  desc: () => "The connection dropped while downloading the speech model. What was already downloaded is kept in this browser. Your file was not sent anywhere.",
  tips: ["Check your internet connection and try again.", "If you're on a restricted network (office, VPN), try another one.", "With Fast quality the model is 40 MB and downloads sooner."],
  retry: "Retry the download",
  again: true,
  read: "Speech model download",
  readText: (e) => `${Math.round((e.ratio ?? 0) * 100)}% downloaded · stopped`,
};
const whisperErrors = (subject: string, retry: string, tips: string[]): Partial<Record<ErrorCode, ErrInfo>> => ({
  NO_SPEECH_DETECTED: {
    title: `We didn't detect speech in ${subject}.`,
    desc: () => "The file has sound, but it only contains music or silence. Whisper needs speech to write the text.",
    tips,
    retry,
    read: "Speech search",
    readText: (e) => `${minSec(total(e.info))} of ${minSec(total(e.info))} analyzed · 0 s of speech detected`,
  },
  LOAD_FAILED: MODEL_ERR,
  DECODE_FAILED: {
    title: "We couldn't read the sound in the file.",
    desc: () => "The browser couldn't get the audio out of this file. It may be damaged, have no audio track or use a format the browser can't read.",
    tips: ["Check that the file plays sound in your player.", "Try the same content as MP4, MP3 or WAV."],
    retry,
  },
  UNSUPPORTED_FORMAT: NOT_MEDIA("audio or video", "an MP4, MOV, WEBM, MP3, WAV or M4A"),
  OUT_OF_MEMORY: { desc: () => "Your browser ran out of memory while transcribing.", tips: [...MEM_TIPS, "Fast quality uses less memory."], retry: "Try again", again: true },
  WHISPER_FAILED: { desc: () => "The speech model stopped before finishing. Your file was not sent anywhere.", tips: ["Try again; what was downloaded is still saved.", ...MEM_TIPS], retry: "Try again", again: true },
});
const whisperJob = (ext: string) => (info: FileInfo): Job => ({ outName: ffName(info, ext), outSeconds: total(info), inputOffset: 0, args: () => [] });

const SUBTITLES_EN: ToolPage = {
  ...TOOL_PAGES.subtitles,
  speedWord: "watch the video",
  whisper: {
    kind: "subtitles",
    liveEmpty: "Subtitles will appear here as soon as transcription starts.",
    copyLabel: "Copy SRT",
    unit: "video",
    formats: [
      { key: "srt", l: "SRT", desc: "Subtitles for video editors", title: "SubRip subtitles" },
      { key: "vtt", l: "VTT", desc: "Subtitles for web players", title: "WebVTT subtitles" },
    ],
  },
  h1: ["Generate ", "subtitles", "\nfor any video."],
  sub: "Subtitle a video and export SRT or VTT. Free, no sign-up, processed on your device.",
  formats: "MP4 · MOV · MKV · WEBM · AVI · MP3 · WAV · no length limit",
  drop: "Drop a video here",
  dropMobile: "Choose a video",
  cta: "Generate subtitles",
  ctaIdleTitle: "Choose a video to start",
  opts: [...WHISPER_OPTS, { kind: "seg", key: "lines", label: "Lines per subtitle", items: ["1", "2"], def: 1, size: "short" }],
  quick: { opt: "quality", items: whisperQuick("video") },
  facts: ["No length limit", "100% free", "No sign-up", "Never leaves your device"],
  how: [
    ["Choose a video", "Video of any length, read straight from your disk."],
    ["Whisper generates the subtitles", "The speech model runs in your browser, so nothing is uploaded."],
    ["Download SRT or VTT", "Take the subtitles ready for your editor or your player."],
  ],
  faqs: WHISPER_FAQS("video"),
  msg: {
    idle: ["Drop a video, I'll subtitle it.", "I detect the language on my own.", "Your video never leaves here.", "No length limit."],
    prep: ["Tuning my ear…", "Getting my notebook ready…", "Dusting off the speech model…"],
    proc: ["Listening closely…", "Cutting into subtitles.", "Going at a good pace.", "Not a comma escapes me."],
    slow: SLOW,
    fin: ["Lining up the timings.", "Preparing SRT and VTT.", "Almost there."],
    done: (d) => ["Done! Subtitles ready.", `${d.outSize} subtitles, not one fewer.`, "Download them as SRT or VTT."],
    error: (e) => (e.code === "NO_SPEECH_DETECTED" ? ["Nobody is speaking here.", "I only hear music.", "Shall we try another video?"] : ["Shall we try again?"]),
  },
  note: {
    idle: "The first time you use a quality, its speech model is downloaded and kept for next time.",
    processing: PROC_NOTE,
    result: "The subtitles only exist in this tab: download them before closing it.",
    error: "Nothing was sent to any server. The whole video was analyzed in this browser.",
  },
  pend: ["Read and prepare", "Transcribe", "Timings and formats"],
  readLabel: "Reading the video",
  procLabel: "Generating subtitles…",
  progressAria: "Subtitle progress",
  viewResult: "View the subtitles",
  procSub: (v) => `${fragDone(v)} of ${fragTotal(v.info)} chunks`,
  runProc: (v) => `Transcribing chunk ${Math.min(fragTotal(v.info), fragDone(v) + 1)} of ${fragTotal(v.info)}`,
  finSub: "Creating SRT and VTT",
  runFin: "Adjusting timings and preparing SRT and VTT",
  procMeta: (v) => whisperMeta(v, ` · ${Number(v.lines) === 0 ? "1 line" : "2 lines"}`),
  counters: (v) => [
    { l: "Video processed", v: minSec(v.doneSeconds), u: ` / ${minSec(v.job.outSeconds)}` },
    { l: "Subtitles", v: String(v.segs?.length ?? 0), u: "" },
    { l: "Words", v: String(wordCount(v.segs)), u: "" },
    { l: "Speed", v: v.speed ? `×${dec(v.speed)}` : "—", u: v.speed ? " realtime" : "" },
  ],
  doneShort: (d) => `${d.outSize} subtitles`,
  opening: "opening the subtitles…",
  tabTitle: { run: "Subtitling", fin: "Ready", done: "Subtitles ready" },
  dir: "subtitles",
  log: {
    start: "Transcribing with Whisper inside your browser",
    done: (d) => `Subtitles ready: ${d.outSize} subtitles in ${minSec(d.elapsed)}`,
  },
  doneTitle: "Subtitles ready.",
  again: "Subtitle another video",
  doneMeta: (d) => `${d.info.name} · ${minSec(d.job.outSeconds)} · ${d.outSize} subtitles · ${langLabelFor(d.values, d.lang, "en")}`,
  errTitle: "We couldn't generate the subtitles.",
  errRead: "Reading the video",
  errors: whisperErrors("the video", "Try another video", [
    "Check that the video has dialogue or narration.",
    "If the voice is faint under music, try Maximum quality.",
    "If the detected language is wrong, choose it by hand.",
  ]),
  job: whisperJob("srt"),
  demo: { ...TOOL_PAGES.subtitles.demo, info: { name: "watercolor-tutorial.mp4", size: 24_600_000, duration: 58.03, ext: "mp4" } },
};

const TRANSCRIBE_EN: ToolPage = {
  ...TOOL_PAGES.transcribe,
  speedWord: "listen to it",
  whisper: {
    kind: "transcribe",
    liveEmpty: "The text will appear here as soon as transcription starts.",
    copyLabel: "Copy text",
    unit: "audio",
    formats: [
      { key: "txt", l: "TXT", desc: "Plain text, to read or paste anywhere", title: "Plain text" },
      { key: "srt", l: "SRT", desc: "Subtitles for video editors", title: "SubRip subtitles" },
      { key: "vtt", l: "VTT", desc: "Subtitles for web players", title: "WebVTT subtitles" },
      { key: "json", l: "JSON", desc: "Chunks with start and end, for developers", title: "Segments with timings" },
      { key: "csv", l: "CSV", desc: "Table for Excel or spreadsheets", title: "Spreadsheet" },
      { key: "docx", l: "DOCX", desc: "Word document, ready to edit", title: "Word document" },
    ],
  },
  h1: ["Transcribe video\nand audio ", "to text", "."],
  sub: "Drop a video or an audio file and get the transcript in minutes. Whisper runs in your browser, so the file never leaves this device.",
  formats: "MP4 · MOV · MKV · WEBM · MP3 · WAV · M4A · FLAC · OGG · no length limit",
  drop: "Drop a video or an audio file here",
  dropMobile: "Choose a video or an audio file",
  cta: "Transcribe",
  ctaIdleTitle: "Choose a file to start",
  opts: [...WHISPER_OPTS, { kind: "tog", key: "timestamps", label: "Timestamps", def: true }],
  quick: { opt: "quality", items: whisperQuick("audio") },
  facts: ["No length limit", "100% free", "No sign-up", "Never leaves your device"],
  how: [
    ["Choose a file", "Video or audio of any length, read straight from your disk."],
    ["Whisper transcribes it", "The speech model runs in your browser, so nothing is uploaded."],
    ["Copy or download", "Take the text as TXT, SRT, VTT, JSON, CSV or DOCX."],
  ],
  faqs: WHISPER_FAQS("file"),
  msg: {
    idle: ["Drop a file, I'll take notes.", "I detect the language on my own.", "Your file never leaves here.", "No length limit."],
    prep: ["Tuning my ear…", "Getting my notebook ready…", "Dusting off the speech model…"],
    proc: ["Listening closely…", "Writing down every word.", "Going at a good pace.", "Not a comma escapes me."],
    slow: SLOW,
    fin: ["Dotting the i's.", "Sorting the timestamps.", "Almost there."],
    done: (d) => ["Done! Everything is written down.", `${wordCount(d.segs)} words, not one fewer.`, "Download it in any format you like."],
    error: (e) =>
      e.code === "LOAD_FAILED" ? ["Oops, the connection dropped.", "What was downloaded isn't lost.", "Shall we try again?"] : e.code === "NO_SPEECH_DETECTED" ? ["Nobody is speaking here.", "I only hear music."] : ["Shall we try again?"],
  },
  note: {
    idle: "The first time you use a quality, its speech model is downloaded and kept for next time.",
    processing: PROC_NOTE,
    result: "The transcript is kept if you reload; download it to save it.",
    error: "Nothing was sent to any server. Whatever part of the model was downloaded is still saved in this browser.",
  },
  pend: ["Read and prepare", "Transcribe", "Timings and formats"],
  readLabel: "Reading the audio",
  procLabel: "Transcribing…",
  progressAria: "Transcription progress",
  viewResult: "View the transcript",
  procSub: (v) => `${fragDone(v)} of ${fragTotal(v.info)} chunks`,
  runProc: (v) => `Transcribing chunk ${Math.min(fragTotal(v.info), fragDone(v) + 1)} of ${fragTotal(v.info)}`,
  finSub: "Creating formats",
  runFin: "Preparing the download formats",
  procMeta: (v) => whisperMeta(v),
  counters: (v) => [
    { l: "Audio transcribed", v: minSec(v.doneSeconds), u: ` / ${minSec(v.job.outSeconds)}` },
    { l: "Chunks", v: String(fragDone(v)), u: ` / ${fragTotal(v.info)}` },
    { l: "Words", v: String(wordCount(v.segs)), u: "" },
    { l: "Speed", v: v.speed ? `×${dec(v.speed)}` : "—", u: v.speed ? " realtime" : "" },
  ],
  doneShort: (d) => `${wordCount(d.segs)} words`,
  opening: "opening the transcript…",
  tabTitle: { run: "Transcribing", fin: "Ready", done: "Transcript ready" },
  dir: "transcriber",
  log: {
    start: "Transcribing with Whisper inside your browser",
    done: (d) => `Transcript ready: ${wordCount(d.segs)} words in ${minSec(d.elapsed)}`,
  },
  doneTitle: "Transcript ready.",
  again: "Transcribe another file",
  doneMeta: (d) => `${d.info.name} · ${minSec(d.job.outSeconds)} of audio · ${wordCount(d.segs)} words · ${langLabelFor(d.values, d.lang, "en")}`,
  errTitle: "We couldn't transcribe the file.",
  errRead: "Reading the audio",
  errors: whisperErrors("the file", "Try another file", [
    "Check that the recording has speech and plays in your player.",
    "If the voice is faint under music, try Maximum quality.",
    "If the detected language is wrong, choose it by hand.",
  ]),
  job: whisperJob("txt"),
  demo: { ...TOOL_PAGES.transcribe.demo, info: { name: "field-notes-ep12.mp3", size: 1_400_000, duration: 58.03, ext: "mp3" } },
};

export const TOOL_PAGES_EN: Record<ToolId, ToolPage> = {
  transcribe: TRANSCRIBE_EN,
  subtitles: SUBTITLES_EN,
  "video-to-mp3": VIDEO_TO_MP3_EN,
  "audio-converter": AUDIO_CONVERTER_EN,
  "audio-cutter": AUDIO_CUTTER_EN,
  "video-compressor": VIDEO_COMPRESSOR_EN,
};

export const getToolPage = (id: ToolId, locale: Locale): ToolPage => (locale === "es" ? TOOL_PAGES[id] : TOOL_PAGES_EN[id]);

export const NOT_SMALLER_EN = {
  message: "The result is not smaller than the original; keep the original.",
  detail: "This video was already well compressed. If you need it smaller, try a lower resolution.",
};
export const notSmaller = (locale: Locale) => (locale === "es" ? NOT_SMALLER : NOT_SMALLER_EN);

const GENERIC_ERR_EN: ErrInfo = {
  desc: () => "The process stopped before finishing. Your file was not sent anywhere.",
  tips: ["Try again with the same file.", "Close other tabs or heavy programs to free up memory."],
};
export const errInfoFor = (tool: ToolPage, code: ErrorCode, locale: Locale): ErrInfo =>
  locale === "es" ? errInfo(tool, code) : tool.errors[code] ?? tool.errors.FFMPEG_FAILED ?? GENERIC_ERR_EN;

export const errorLabelFor = (e: ErrView, locale: Locale = "en") => (locale === "es" ? errorLabel(e) : isTruncated(e) ? `${e.code} · TRUNCATED` : e.code);
