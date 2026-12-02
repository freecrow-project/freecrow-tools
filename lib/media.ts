export const ACCEPTED_EXTENSIONS = ["mp4", "mov", "mkv", "webm", "mp3", "wav", "m4a", "flac", "ogg", "oga", "opus", "aac"];

export function isSupportedMedia(file: { name: string; type: string }): boolean {
  if (file.type.startsWith("audio/") || file.type.startsWith("video/")) return true;
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  return ACCEPTED_EXTENSIONS.includes(ext);
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "";
  const total = Math.round(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

export function formatSize(bytes: number): string {
  if (bytes >= 1e9) return `${(bytes / 1e9).toFixed(1)} GB`;
  if (bytes >= 1e6) return `${Math.round(bytes / 1e6)} MB`;
  return `${Math.max(1, Math.round(bytes / 1e3))} KB`;
}

const pad2 = (n: number) => String(n).padStart(2, "0");

export const dec = (n: number) => n.toFixed(1).replace(".", ",");

export function minSec(seconds: number): string {
  const n = Math.max(0, Math.round(seconds));
  return `${Math.floor(n / 60)}:${pad2(n % 60)}`;
}

export function clockDec(seconds: number, lead = true): string {
  const t = Math.max(0, Math.round(seconds * 10)) / 10;
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  const ss = s.toFixed(1).padStart(4, "0").replace(".", ",");
  if (h) return `${h}:${pad2(m)}:${ss}`;
  return `${lead ? pad2(m) : m}:${ss}`;
}

export function parseClock(text: string): number {
  const parts = text.trim().replace(",", ".").split(":");
  if (!parts.length || parts.length > 3 || parts.some((p) => !/^\d+(\.\d+)?$/.test(p))) return Number.NaN;
  return parts.reduce((acc, p) => acc * 60 + Number(p), 0);
}

export function formatSizeEs(bytes: number): string {
  if (bytes >= 1e9) return `${dec(bytes / 1e9)} GB`;
  if (bytes >= 1e6) return `${dec(bytes / 1e6)} MB`;
  return `${Math.max(1, Math.round(bytes / 1e3))} KB`;
}

export function baseName(name: string): string {
  const i = name.lastIndexOf(".");
  return (i > 0 ? name.slice(0, i) : name) || "transcript";
}

export function readDuration(file: File): Promise<number> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const el = document.createElement("video");
    el.preload = "metadata";
    const done = (value: number) => {
      URL.revokeObjectURL(url);
      resolve(value);
    };
    el.onloadedmetadata = () => done(el.duration);
    el.onerror = () => done(Number.NaN);
    el.src = url;
  });
}

export function saveFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function saveBlob(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const decEn = (n: number) => n.toFixed(1);

export function clockDecEn(seconds: number, lead = true): string {
  return clockDec(seconds, lead).replace(",", ".");
}

export function formatSizeEn(bytes: number): string {
  if (bytes >= 1e9) return `${decEn(bytes / 1e9)} GB`;
  if (bytes >= 1e6) return `${decEn(bytes / 1e6)} MB`;
  return `${Math.max(1, Math.round(bytes / 1e3))} KB`;
}
