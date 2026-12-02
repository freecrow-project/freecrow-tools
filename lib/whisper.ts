import type { Segment } from "./exporters";

export const WHISPER_SAMPLE_RATE = 16_000;

export type AudioChunk = {
  audio: Float32Array;
  offset: number;
};

export type WhisperChunk = {
  text: string;
  timestamp: [number | null, number | null];
};

export function splitAudio(audio: Float32Array, sampleRate = WHISPER_SAMPLE_RATE, seconds = 30): AudioChunk[] {
  const size = sampleRate * seconds;
  const chunks: AudioChunk[] = [];
  for (let start = 0; start < audio.length; start += size) {
    chunks.push({ audio: audio.slice(start, start + size), offset: start / sampleRate });
  }
  return chunks;
}

export function resampleTo16Khz(input: Float32Array, sampleRate: number): Float32Array {
  if (sampleRate === WHISPER_SAMPLE_RATE) return input.slice();
  const ratio = sampleRate / WHISPER_SAMPLE_RATE;
  const output = new Float32Array(Math.round(input.length / ratio));
  for (let i = 0; i < output.length; i += 1) {
    const position = i * ratio;
    const left = Math.floor(position);
    const right = Math.min(left + 1, input.length - 1);
    const mix = position - left;
    output[i] = input[left] * (1 - mix) + input[right] * mix;
  }
  return output;
}

export function mapWhisperChunks(chunks: WhisperChunk[], offset: number, windowDuration: number): Segment[] {
  return chunks.flatMap(({ text, timestamp }) => {
    const clean = text.trim();
    if (!clean) return [];
    const start = offset + (timestamp[0] ?? 0);
    const end = offset + (timestamp[1] ?? windowDuration);
    return [{ start, end, text: clean }];
  });
}

function wrapWords(words: string[], maxChars: number): string[] {
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if (cur && cur.length + 1 + w.length > maxChars) {
      lines.push(cur);
      cur = w;
    } else cur = cur ? `${cur} ${w}` : w;
  }
  if (cur) lines.push(cur);
  return lines;
}

export function fitCues(segments: Segment[], maxLines: number, maxChars = 42): Segment[] {
  return segments.flatMap((seg) => {
    const lines = wrapWords(seg.text.trim().split(/\s+/).filter(Boolean), maxChars);
    if (!lines.length) return [];
    const groups: string[][] = [];
    for (let i = 0; i < lines.length; i += maxLines) groups.push(lines.slice(i, i + maxLines));
    const total = lines.join(" ").length || 1;
    const span = Math.max(0, seg.end - seg.start);
    let at = seg.start;
    return groups.map((g, i) => {
      const len = g.join(" ").length;
      const end = i === groups.length - 1 ? seg.end : at + (span * len) / total;
      const cue = { ...seg, start: at, end, text: g.join("\n") };
      at = end;
      return cue;
    });
  });
}

export async function decodeToMono16Khz(file: File): Promise<Float32Array> {
  const context = new AudioContext();
  try {
    const decoded = await context.decodeAudioData(await file.arrayBuffer());
    const mono = new Float32Array(decoded.length);
    for (let channel = 0; channel < decoded.numberOfChannels; channel += 1) {
      const data = decoded.getChannelData(channel);
      for (let i = 0; i < data.length; i += 1) mono[i] += data[i] / decoded.numberOfChannels;
    }
    return resampleTo16Khz(mono, decoded.sampleRate);
  } finally {
    await context.close();
  }
}
