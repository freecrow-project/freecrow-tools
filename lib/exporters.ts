export type Segment = {
  start: number;
  end: number;
  text: string;
  speaker?: string;
};

export type ExportOptions = {
  timestamps?: boolean;
  speakers?: boolean;
  language?: string;
};

export type ExportFormat = "txt" | "srt" | "vtt" | "json" | "csv" | "docx";

export function formatTimestamp(seconds: number, msSeparator: "," | "."): string {
  const totalMs = Number.isFinite(seconds) && seconds > 0 ? Math.round(seconds * 1000) : 0;
  const h = Math.floor(totalMs / 3_600_000);
  const m = Math.floor((totalMs % 3_600_000) / 60_000);
  const s = Math.floor((totalMs % 60_000) / 1000);
  const ms = totalMs % 1000;
  const pad = (n: number, w = 2) => String(n).padStart(w, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)}${msSeparator}${pad(ms, 3)}`;
}

const clean = (seg: Segment) => seg.text.trim();

export function toTXT(segments: Segment[], opts: ExportOptions = {}): string {
  return segments
    .map((seg) => {
      const time = opts.timestamps ? `[${formatTimestamp(seg.start, ".").slice(0, 8)}] ` : "";
      const who = opts.speakers && seg.speaker ? `${seg.speaker}: ` : "";
      return `${time}${who}${clean(seg)}\n`;
    })
    .join("");
}

export function toSRT(segments: Segment[], opts: ExportOptions = {}): string {
  return segments
    .map((seg, i) => {
      const who = opts.speakers && seg.speaker ? `${seg.speaker}: ` : "";
      return `${i + 1}\n${formatTimestamp(seg.start, ",")} --> ${formatTimestamp(seg.end, ",")}\n${who}${clean(seg)}\n`;
    })
    .join("\n");
}

export function toVTT(segments: Segment[], opts: ExportOptions = {}): string {
  const cues = segments.map((seg) => {
    const text = opts.speakers && seg.speaker ? `<v ${seg.speaker}>${clean(seg)}` : clean(seg);
    return `${formatTimestamp(seg.start, ".")} --> ${formatTimestamp(seg.end, ".")}\n${text}\n`;
  });
  return cues.length ? `WEBVTT\n\n${cues.join("\n")}` : "WEBVTT\n";
}

export function toJSON(segments: Segment[], opts: ExportOptions = {}): string {
  const cleaned = segments.map((seg) => ({
    start: seg.start,
    end: seg.end,
    text: clean(seg),
    ...(seg.speaker ? { speaker: seg.speaker } : {}),
  }));
  return JSON.stringify(
    {
      language: opts.language ?? null,
      text: cleaned.map((s) => s.text).join(" "),
      segments: cleaned,
    },
    null,
    2,
  );
}

const csvCell = (value: string) => (/[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);

export function toCSV(segments: Segment[]): string {
  const rows = segments.map((seg) =>
    [formatTimestamp(seg.start, "."), formatTimestamp(seg.end, "."), seg.speaker ?? "", clean(seg)]
      .map(csvCell)
      .join(","),
  );
  return ["start,end,speaker,text", ...rows].join("\n") + "\n";
}

export const MIME: Record<ExportFormat, string> = {
  txt: "text/plain;charset=utf-8",
  srt: "application/x-subrip;charset=utf-8",
  vtt: "text/vtt;charset=utf-8",
  json: "application/json;charset=utf-8",
  csv: "text/csv;charset=utf-8",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export function exportAs(format: Exclude<ExportFormat, "docx">, segments: Segment[], opts: ExportOptions = {}): string {
  switch (format) {
    case "txt":
      return toTXT(segments, opts);
    case "srt":
      return toSRT(segments, opts);
    case "vtt":
      return toVTT(segments, opts);
    case "json":
      return toJSON(segments, opts);
    case "csv":
      return toCSV(segments);
  }
}

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of data) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function zipStored(files: { name: string; data: Uint8Array }[]): Uint8Array {
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name);
    const crc = crc32(f.data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(6, 0x0800, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, f.data.length, true);
    local.setUint32(22, f.data.length, true);
    local.setUint16(26, name.length, true);
    parts.push(new Uint8Array(local.buffer), name, f.data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true);
    c.setUint16(4, 20, true);
    c.setUint16(6, 20, true);
    c.setUint16(8, 0x0800, true);
    c.setUint32(16, crc, true);
    c.setUint32(20, f.data.length, true);
    c.setUint32(24, f.data.length, true);
    c.setUint16(28, name.length, true);
    c.setUint32(42, offset, true);
    central.push(new Uint8Array(c.buffer), name);
    offset += 30 + name.length + f.data.length;
  }
  const size = central.reduce((n, p) => n + p.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, size, true);
  end.setUint32(16, offset, true);
  const all = [...parts, ...central, new Uint8Array(end.buffer)];
  const out = new Uint8Array(all.reduce((n, p) => n + p.length, 0));
  let pos = 0;
  for (const p of all) {
    out.set(p, pos);
    pos += p.length;
  }
  return out;
}

const xmlEscape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function toDOCX(segments: Segment[], opts: ExportOptions = {}): Blob {
  const enc = new TextEncoder();
  const paragraphs = segments
    .map((seg) => {
      const time = opts.timestamps ? `[${formatTimestamp(seg.start, ".").slice(0, 8)}] ` : "";
      const who = opts.speakers && seg.speaker ? `${seg.speaker}: ` : "";
      return `<w:p><w:r><w:t xml:space="preserve">${xmlEscape(time + who + clean(seg))}</w:t></w:r></w:p>`;
    })
    .join("");
  const head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const files = [
    {
      name: "[Content_Types].xml",
      data: enc.encode(
        `${head}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`,
      ),
    },
    {
      name: "_rels/.rels",
      data: enc.encode(
        `${head}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`,
      ),
    },
    {
      name: "word/document.xml",
      data: enc.encode(
        `${head}<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${paragraphs}</w:body></w:document>`,
      ),
    },
  ];
  return new Blob([zipStored(files) as BlobPart], { type: MIME.docx });
}
