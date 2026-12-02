export type AudioFormat = "mp3" | "wav" | "ogg" | "flac" | "m4a";

const CODEC: Record<AudioFormat, string> = {
  mp3: "libmp3lame",
  wav: "pcm_s16le",
  ogg: "libvorbis",
  flac: "flac",
  m4a: "aac",
};

export function audioArgs(input: string, output: string, opts: { format: AudioFormat; bitrate: number }): string[] {
  const args = ["-i", input, "-vn", "-c:a", CODEC[opts.format]];
  if (opts.format !== "wav" && opts.format !== "flac") args.push("-b:a", `${opts.bitrate}k`);
  args.push(output);
  return args;
}

export function cutArgs(input: string, output: string, start: number, end: number): string[] {
  return ["-ss", String(start), "-to", String(end), "-i", input, "-c:a", "libmp3lame", "-b:a", "192k", output];
}

export function compressArgs(input: string, output: string, opts: { crf: number; height: number; mute?: boolean }): string[] {
  const args = ["-i", input, "-c:v", "libx264", "-preset", "veryfast", "-crf", String(opts.crf)];
  if (opts.height > 0) args.push("-vf", `scale=-2:${opts.height}`);
  args.push(...(opts.mute ? ["-an"] : ["-c:a", "aac", "-b:a", "128k"]), "-movflags", "+faststart", output);
  return args;
}

export function mp3Args(input: string, output: string, opts: { bitrate: number; normalize: boolean }): string[] {
  const args = ["-hide_banner", "-i", input, "-vn", "-map", "0:a:0", "-c:a", "libmp3lame", "-b:a", `${opts.bitrate}k`, "-ar", "44100"];
  if (opts.normalize) args.push("-af", "loudnorm");
  args.push(output);
  return args;
}

const TRIM_ENC: Record<string, string[]> = {
  mp3: ["-c:a", "libmp3lame", "-b:a", "320k"],
  wav: ["-c:a", "pcm_s16le"],
  ogg: ["-c:a", "libvorbis", "-q:a", "6"],
  flac: ["-c:a", "flac"],
  m4a: ["-c:a", "aac", "-b:a", "256k"],
};

export type TrimFormat = "original" | "mp3" | "wav";

export function trimExt(fileName: string, format: TrimFormat): string {
  if (format !== "original") return format;
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  return ext in TRIM_ENC ? ext : "mp3";
}

const num = (n: number) => String(Number(n.toFixed(3)));

export function trimArgs(
  input: string,
  output: string,
  ext: string,
  opts: { start: number; end: number; fadeIn: boolean; fadeOut: boolean },
): string[] {
  const dur = Math.max(0, opts.end - opts.start);
  const fade = Math.min(1, dur / 2);
  const filters: string[] = [];
  if (opts.fadeIn && fade > 0) filters.push(`afade=t=in:d=${num(fade)}`);
  if (opts.fadeOut && fade > 0) filters.push(`afade=t=out:st=${num(dur - fade)}:d=${num(fade)}`);
  const args = ["-hide_banner", "-ss", num(opts.start), "-i", input, "-t", num(dur), "-vn"];
  if (filters.length) args.push("-af", filters.join(","));
  args.push(...(TRIM_ENC[ext] ?? TRIM_ENC.mp3), output);
  return args;
}

export function parseFfmpegTime(line: string): number | null {
  const m = /time=\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(line);
  return m ? Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) : null;
}

export type FfmpegErrorCode = "LOAD_FAILED" | "OUT_OF_MEMORY" | "DECODE_FAILED" | "FFMPEG_FAILED" | "NO_AUDIO_TRACK";

export function classifyFfmpegError(error: unknown, log: string[], loaded: boolean): FfmpegErrorCode {
  if (!loaded) return "LOAD_FAILED";
  const text = `${log.join("\n")}\n${String(error)}`;
  if (/out of memory|cannot enlarge memory|memory access out of bounds/i.test(text)) return "OUT_OF_MEMORY";
  if (/matches no streams|does not contain any stream/i.test(text)) return "NO_AUDIO_TRACK";
  if (/invalid data found|header missing|error while decoding|moov atom not found|could not find codec/i.test(text)) return "DECODE_FAILED";
  return "FFMPEG_FAILED";
}

export function outputName(name: string, ext: string, suffix = ""): string {
  const i = name.lastIndexOf(".");
  const base = (i > 0 ? name.slice(0, i) : name) || "archivo";
  return `${base}${suffix}.${ext}`;
}
