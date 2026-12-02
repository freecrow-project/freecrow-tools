import { describe, expect, it } from "vitest";
import {
  AUDIO_CONVERTER, DOC_ROUTES, SUBTITLES, TOOL_IDS, TOOL_PAGES, TRANSCRIBE, VIDEO_COMPRESSOR, VIDEO_TO_MP3,
  errInfo, fragTotal, langLabel, wordCount,
} from "./tools";
import { DOC_NAV, getDoc, segs } from "./docs";

const video = { name: "clip.mov", size: 10e6, duration: 90, ext: "mov" };
const audio = { name: "voz.mp3", size: 3e6, duration: 120, ext: "mp3" };

describe("fichas de herramientas", () => {
  it("las seis herramientas tienen pasos, preguntas y nota rápida completas", () => {
    for (const id of TOOL_IDS) {
      const t = TOOL_PAGES[id];
      expect(t.id).toBe(id);
      expect(t.how).toHaveLength(3);
      expect(t.faqs.length).toBeGreaterThan(4);
      const opt = t.opts.find((o) => o.key === t.quick.opt);
      expect(opt && "items" in opt ? opt.items.length : -1).toBe(t.quick.items.length);
      expect(t.job(t.demo.info, t.demo.values)).not.toBeNull();
    }
  });

  it("vídeo a MP3: calidad y normalizado llegan a ffmpeg", () => {
    const job = VIDEO_TO_MP3.job(video, { quality: 2, normalize: true });
    expect(job?.outName).toBe("clip.mp3");
    expect(job?.outSeconds).toBe(90);
    const args = job?.args("in.mov", "out.mp3") ?? [];
    expect(args).toContain("320k");
    expect(args).toContain("loudnorm");
  });

  it("conversor: mismo formato añade sufijo y los formatos sin pérdida no llevan bitrate", () => {
    expect(AUDIO_CONVERTER.job(audio, { format: 0, quality: 2 })?.outName).toBe("voz-convertido.mp3");
    const flac = AUDIO_CONVERTER.job(audio, { format: 3, quality: 3 });
    expect(flac?.outName).toBe("voz.flac");
    expect(flac?.args("in.mp3", "out.flac")).not.toContain("-b:a");
  });

  it("compresor: nivel, resolución y quitar audio", () => {
    const args = VIDEO_COMPRESSOR.job(video, { level: 2, res: 2, mute: true })?.args("in.mov", "out.mp4") ?? [];
    expect(args).toContain("33");
    expect(args).toContain("scale=-2:720");
    expect(args).toContain("-an");
    expect(VIDEO_COMPRESSOR.job(video, { level: 1, res: 0, mute: false })?.outName).toBe("clip-comprimido.mp4");
  });

  it("whisper: fragmentos, idioma y palabras", () => {
    expect(fragTotal(audio)).toBe(4);
    expect(langLabel({ lang: 0 }, "es")).toBe("español (detectado)");
    expect(langLabel({ lang: 2 })).toBe("español");
    expect(wordCount([{ start: 0, end: 1, text: "hola  qué tal" }])).toBe(3);
    expect(TRANSCRIBE.whisper?.formats.map((f) => f.key)).toEqual(["txt", "srt", "vtt", "json", "csv", "docx"]);
    expect(SUBTITLES.whisper?.formats.map((f) => f.key)).toEqual(["srt", "vtt"]);
  });

  it("todo código de error tiene texto, con respaldo genérico", () => {
    expect(errInfo(SUBTITLES, "NO_SPEECH_DETECTED").title).toContain("voz");
    expect(errInfo(VIDEO_TO_MP3, "NO_AUDIO_TRACK").retry).toBe("Probar con otro vídeo");
    expect(errInfo(TRANSCRIBE, "FFMPEG_FAILED").desc({ info: audio, code: "FFMPEG_FAILED", readSeconds: null }).length).toBeGreaterThan(10);
  });
});

describe("páginas informativas", () => {
  it("rutas únicas y contenido en español", () => {
    expect(new Set(Object.values(DOC_ROUTES)).size).toBe(Object.keys(DOC_ROUTES).length);
    for (const [k] of DOC_NAV) {
      const d = getDoc(k);
      expect(d.title.length).toBeGreaterThan(3);
      expect(d.secs.length).toBeGreaterThan(0);
    }
    expect(getDoc("legal").title).toBe("Aviso legal");
  });

  it("segs reconoce correos, enlaces y marcadores", () => {
    const s = segs("Escribe a help@freecrow.com o mira <https://x.org|x.org> {Pendiente}");
    expect(s.find((x) => x.kind === "mail")?.href).toBe("mailto:help@freecrow.com");
    expect(s.find((x) => x.kind === "link")?.t).toBe("x.org");
    expect(s.find((x) => x.kind === "dz")?.t).toBe("Pendiente");
  });
});
