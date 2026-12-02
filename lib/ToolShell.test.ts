import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ToolShell from "../components/ToolShell";
import { AUDIO_CUTTER } from "@/lib/tools";
import { useToolRun } from "../components/useToolRun";

vi.mock("../components/useToolRun", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../components/useToolRun")>();
  return { ...actual, useToolRun: vi.fn() };
});

describe("ToolShell procesando", () => {
  beforeEach(() => {
    const now = 1_800_000;
    const info = AUDIO_CUTTER.demo.info;
    const values = AUDIO_CUTTER.demo.values;
    vi.mocked(useToolRun).mockReturnValue({
      phase: "processing",
      file: null,
      info,
      values,
      setValues: vi.fn(),
      job: AUDIO_CUTTER.job(info, values),
      track: { stage: 1, loading: false, ratio: 0.4, t0: now - 5_000, prep: now - 2_600, lastAt: now, slowAt: null },
      now,
      log: [{ k: "cmt", text: "Procesando en el navegador", at: now - 1_000 }],
      result: null,
      error: null,
      demo: true,
      pick: vi.fn(),
      start: vi.fn(),
      cancel: vi.fn(),
      reset: vi.fn(),
      openResult: vi.fn(),
    });
  });

  it("renderiza la estructura simplificada v3 sin elementos heredados", () => {
    const html = renderToStaticMarkup(createElement(ToolShell, { id: "audio-cutter", canonicalPath: "/cortar-audio/" }));

    expect(html).toContain("Cancelar");
    expect(html).toContain("Transcurrido");
    expect(html).toContain("Quedan");
    expect(html).toContain("Registro de actividad");
    expect(html).toContain("Tu archivo no sale de tu navegador");
    expect(html).not.toContain('aria-label="Pasos"');
    expect(html).not.toContain("Paso 2 de 3");
    expect(html).not.toContain("¿Tarda más de lo habitual?");
    expect(html).not.toContain("Velocidad");
  });
});
