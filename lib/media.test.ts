import { describe, expect, it } from "vitest";
import { baseName, clockDec, dec, formatDuration, formatSize, formatSizeEs, isSupportedMedia, minSec, parseClock } from "./media";

describe("isSupportedMedia", () => {
  it("acepta por tipo MIME o por extensión", () => {
    expect(isSupportedMedia({ name: "a.bin", type: "audio/mpeg" })).toBe(true);
    expect(isSupportedMedia({ name: "clip.MKV", type: "" })).toBe(true);
  });
  it("rechaza hojas de cálculo", () => {
    expect(isSupportedMedia({ name: "budget-2026.xlsx", type: "application/vnd.ms-excel" })).toBe(false);
  });
});

describe("formatos de presentación", () => {
  it("duración", () => {
    expect(formatDuration(2892)).toBe("48:12");
    expect(formatDuration(9667)).toBe("2:41:07");
    expect(formatDuration(Number.NaN)).toBe("");
  });
  it("tamaño", () => {
    expect(formatSize(412_000_000)).toBe("412 MB");
    expect(formatSize(3_800_000_000)).toBe("3.8 GB");
  });
  it("formatos en español", () => {
    expect(dec(28.6)).toBe("28,6");
    expect(minSec(204.07)).toBe("3:24");
    expect(clockDec(12.4)).toBe("00:12,4");
    expect(clockDec(28.6, false)).toBe("0:28,6");
    expect(clockDec(3725.25)).toBe("1:02:05,3");
    expect(formatSizeEs(7_800_000)).toBe("7,8 MB");
    expect(formatSizeEs(412_000)).toBe("412 KB");
  });
  it("lee tiempos escritos a mano", () => {
    expect(parseClock("00:12,4")).toBeCloseTo(12.4);
    expect(parseClock("1:02:05.5")).toBeCloseTo(3725.5);
    expect(parseClock("41")).toBe(41);
    expect(parseClock("abc")).toBeNaN();
  });
  it("nombre base", () => {
    expect(baseName("field-notes-ep12.mp4")).toBe("field-notes-ep12");
    expect(baseName(".hidden")).toBe(".hidden");
  });
});
