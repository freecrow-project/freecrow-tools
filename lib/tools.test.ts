import { describe, expect, it } from "vitest";
import { TOOLS, crowSrc, getTool } from "./tools";

describe("TOOLS", () => {
  it("tiene slugs y rutas únicos", () => {
    expect(new Set(TOOLS.map((t) => t.slug)).size).toBe(TOOLS.length);
    expect(new Set(TOOLS.map((t) => t.href)).size).toBe(TOOLS.length);
  });
  it("todas las herramientas tienen nombre en los dos idiomas", () => {
    for (const t of TOOLS) {
      expect(t.name.en && t.name.es && t.blurb.en && t.blurb.es).toBeTruthy();
    }
  });
  it("el transcriptor está activo", () => {
    expect(getTool("transcribe")?.status).toBe("live");
  });
  it("pose desconocida cae al cuervo base", () => {
    expect(crowSrc("pillo", "desconocida")).toBe("/cuervo-pillo.svg");
  });

  it("pose entregada usa su SVG", () => {
    expect(crowSrc("pillo", "audio-cutter")).toBe("/cuervo/cuervo-audio-cutter.svg");
  });
});

import { AUDIO_CUTTER, POP_IDS, TOOL_IDS, TOOL_NAV, barGroups } from "./tools";

describe("shell de herramientas", () => {
  it("cada herramienta tiene ruta propia y relacionadas válidas", () => {
    expect(new Set(TOOL_IDS.map((id) => TOOL_NAV[id].route)).size).toBe(TOOL_IDS.length);
    for (const id of TOOL_IDS) for (const r of TOOL_NAV[id].rel) expect(TOOL_IDS).toContain(r);
  });
  it("la barra incluye siempre la herramienta actual", () => {
    expect(POP_IDS[0]).toBe("transcribe");
    const g = barGroups([], "audio-cutter", 3);
    expect([...g.recent, ...g.popular]).toContain("audio-cutter");
  });
  it("cortar audio: trabajo real a partir del archivo y las opciones", () => {
    const info = { name: "voz.flac", size: 1e6, duration: 60, ext: "flac" };
    const job = AUDIO_CUTTER.job(info, { start: 10, end: 20, fadeIn: false, fadeOut: true, format: 0 });
    expect(job?.outName).toBe("voz-recorte.flac");
    expect(job?.outSeconds).toBe(10);
    expect(job?.args("in.flac", "out.flac")).toContain("afade=t=out:st=9:d=1");
    expect(AUDIO_CUTTER.job(info, { start: 20, end: 20, format: 1 })).toBeNull();
    expect(AUDIO_CUTTER.job(info, { start: 0, end: 5, format: 2 })?.outName).toBe("voz-recorte.wav");
  });
  it("cortar audio: pasos, preguntas y textos completos", () => {
    expect(AUDIO_CUTTER.how).toHaveLength(3);
    expect(AUDIO_CUTTER.faqs.length).toBeGreaterThan(0);
    expect(AUDIO_CUTTER.quick.items).toHaveLength(3);
  });
});

import { SUBTITLES_HOW } from "./ffmpegCopy";

describe("subtitles how-it-works", () => {
  it("has 3 steps in en and es", () => {
    expect(SUBTITLES_HOW.en.steps).toHaveLength(3);
    expect(SUBTITLES_HOW.es.steps).toHaveLength(3);
  });
});
