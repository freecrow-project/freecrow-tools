import { describe, expect, it } from "vitest";
import {
  formatTimestamp,
  MIME,
  toCSV,
  toDOCX,
  toJSON,
  toSRT,
  toTXT,
  toVTT,
  type Segment,
} from "./exporters";

const segments: Segment[] = [
  { start: 0, end: 2.5, text: "Hello and welcome.", speaker: "Speaker 1" },
  { start: 2.5, end: 65.042, text: "Thanks, glad to be here.", speaker: "Speaker 2" },
  { start: 3725.9, end: 3727, text: "  Bye.  " },
];

describe("formatTimestamp", () => {
  it("usa coma para SRT", () => {
    expect(formatTimestamp(65.042, ",")).toBe("00:01:05,042");
  });
  it("usa punto para VTT", () => {
    expect(formatTimestamp(3725.9, ".")).toBe("01:02:05.900");
  });
  it("redondea milisegundos sin desbordar", () => {
    expect(formatTimestamp(1.9999, ".")).toBe("00:00:02.000");
  });
  it("trata negativos y NaN como cero", () => {
    expect(formatTimestamp(-3, ",")).toBe("00:00:00,000");
    expect(formatTimestamp(Number.NaN, ",")).toBe("00:00:00,000");
  });
});

describe("toTXT", () => {
  it("texto plano por defecto, una línea por segmento y sin espacios sobrantes", () => {
    expect(toTXT(segments)).toBe("Hello and welcome.\nThanks, glad to be here.\nBye.\n");
  });
  it("con marcas de tiempo y hablantes", () => {
    expect(toTXT(segments, { timestamps: true, speakers: true })).toBe(
      "[00:00:00] Speaker 1: Hello and welcome.\n" +
        "[00:00:02] Speaker 2: Thanks, glad to be here.\n" +
        "[01:02:05] Bye.\n",
    );
  });
  it("vacío devuelve cadena vacía", () => {
    expect(toTXT([])).toBe("");
  });
});

describe("toSRT", () => {
  it("numera desde 1, usa coma y separa bloques con línea en blanco", () => {
    expect(toSRT(segments.slice(0, 2))).toBe(
      "1\n00:00:00,000 --> 00:00:02,500\nHello and welcome.\n\n" +
        "2\n00:00:02,500 --> 00:01:05,042\nThanks, glad to be here.\n",
    );
  });
  it("incluye hablante si se pide", () => {
    expect(toSRT(segments.slice(0, 1), { speakers: true })).toBe(
      "1\n00:00:00,000 --> 00:00:02,500\nSpeaker 1: Hello and welcome.\n",
    );
  });
});

describe("toVTT", () => {
  it("empieza por WEBVTT y usa punto", () => {
    expect(toVTT(segments.slice(0, 1))).toBe(
      "WEBVTT\n\n00:00:00.000 --> 00:00:02.500\nHello and welcome.\n",
    );
  });
  it("usa etiqueta de voz <v> para hablantes", () => {
    expect(toVTT(segments.slice(1, 2), { speakers: true })).toBe(
      "WEBVTT\n\n00:00:02.500 --> 00:01:05.042\n<v Speaker 2>Thanks, glad to be here.\n",
    );
  });
  it("sin segmentos solo cabecera", () => {
    expect(toVTT([])).toBe("WEBVTT\n");
  });
});

describe("toJSON", () => {
  it("produce JSON válido con idioma y segmentos limpios", () => {
    const parsed = JSON.parse(toJSON(segments, { language: "en" }));
    expect(parsed.language).toBe("en");
    expect(parsed.segments).toHaveLength(3);
    expect(parsed.segments[2]).toEqual({ start: 3725.9, end: 3727, text: "Bye." });
    expect(parsed.text).toBe("Hello and welcome. Thanks, glad to be here. Bye.");
  });
});

describe("toCSV", () => {
  it("cabecera y escapado de comillas y comas", () => {
    const csv = toCSV([{ start: 0, end: 1, text: 'He said "hi", then left', speaker: "A" }]);
    expect(csv).toBe('start,end,speaker,text\n00:00:00.000,00:00:01.000,A,"He said ""hi"", then left"\n');
  });
});

describe("toDOCX", () => {
  it("genera un zip con word/document.xml y escapa XML", async () => {
    const blob = toDOCX([{ start: 0, end: 1, text: "A & B <c>" }]);
    expect(blob.type).toBe(MIME.docx);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    expect(String.fromCharCode(bytes[0], bytes[1])).toBe("PK");
    const text = new TextDecoder().decode(bytes);
    expect(text).toContain("word/document.xml");
    expect(text).toContain("A &amp; B &lt;c&gt;");
  });
});
