/// <reference lib="webworker" />

import { Tensor, pipeline } from "@huggingface/transformers";
import { mapWhisperChunks, splitAudio, type WhisperChunk } from "./whisper";
import type { Segment } from "./exporters";

const MODELS = ["onnx-community/whisper-tiny", "onnx-community/whisper-base", "onnx-community/whisper-small"];

type Transcriber = (
  audio: Float32Array,
  options: { return_timestamps: true; task: "transcribe"; language?: string },
) => Promise<{ text: string; chunks?: WhisperChunk[]; language?: string }>;

type ModelProgress = {
  status: string;
  file?: string;
  progress?: number;
};

const DETECTABLE = ["en", "es", "fr", "de", "it", "pt", "nl", "pl", "sv", "ca", "ja", "zh"];

type Pipe = {
  processor: (audio: Float32Array) => Promise<{ input_features: Tensor }>;
  tokenizer: { model: { convert_tokens_to_ids: (tokens: string[]) => number[] } };
  model: (inputs: Record<string, Tensor>) => Promise<{ logits: Tensor }>;
};

let transcriber: Transcriber | null = null;
let rawPipe: Pipe | null = null;
let loadedModel = "";

async function detectLanguage(audio: Float32Array): Promise<string> {
  if (!rawPipe) return "en";
  const { processor, tokenizer, model } = rawPipe;
  const { input_features } = await processor(audio);
  const [start] = tokenizer.model.convert_tokens_to_ids(["<|startoftranscript|>"]);
  const decoder_input_ids = new Tensor("int64", BigInt64Array.from([BigInt(start)]), [1, 1]);
  const { logits } = await model({ input_features, decoder_input_ids });
  const scores = logits.data as Float32Array;
  const ids = tokenizer.model.convert_tokens_to_ids(DETECTABLE.map((code) => `<|${code}|>`));
  let best = 0;
  ids.forEach((id, index) => {
    if (scores[id] > scores[ids[best]]) best = index;
  });
  return DETECTABLE[best];
}

async function getTranscriber(model: string): Promise<Transcriber> {
  if (transcriber && loadedModel === model) {
    self.postMessage({ type: "progress", stage: "model", progress: 100 });
    return transcriber;
  }

  const files = new Map<string, number>();
  const loaded = await pipeline("automatic-speech-recognition", model, {
    progress_callback: (event: ModelProgress) => {
      if (event.file && typeof event.progress === "number") files.set(event.file, event.progress);
      if (event.file && event.status === "done") files.set(event.file, 100);
      if (files.size > 0) {
        const progress = [...files.values()].reduce((sum, value) => sum + value, 0) / files.size;
        self.postMessage({ type: "progress", stage: "model", progress });
      }
    },
  });
  rawPipe = loaded as unknown as Pipe;
  transcriber = loaded as unknown as Transcriber;
  loadedModel = model;
  self.postMessage({ type: "progress", stage: "model", progress: 100 });
  return transcriber;
}

self.addEventListener("message", async (event: MessageEvent<{ audio: Float32Array; language: string; quality?: number }>) => {
  try {
    const run = await getTranscriber(MODELS[event.data.quality ?? 0] ?? MODELS[0]);
    self.postMessage({ type: "progress", stage: "ready" });
    const chunks = splitAudio(event.data.audio);
    const segments: Segment[] = [];
    let detectedLanguage: string | undefined =
      event.data.language === "auto" ? await detectLanguage(chunks[0].audio) : event.data.language;

    for (let i = 0; i < chunks.length; i += 1) {
      const chunk = chunks[i];
      const output = await run(chunk.audio, {
        return_timestamps: true,
        task: "transcribe",
        language: detectedLanguage,
      });
      const duration = chunk.audio.length / 16_000;
      const mapped = output.chunks?.length
        ? mapWhisperChunks(output.chunks, chunk.offset, duration)
        : output.text.trim()
          ? [{ start: chunk.offset, end: chunk.offset + duration, text: output.text.trim() }]
          : [];
      segments.push(...mapped);
      self.postMessage({
        type: "progress",
        stage: "transcription",
        progress: ((i + 1) / chunks.length) * 100,
        segments,
        language: detectedLanguage,
      });
    }

    self.postMessage({ type: "done", segments, language: detectedLanguage });
  } catch (error) {
    self.postMessage({ type: "error", message: error instanceof Error ? error.message : String(error) });
  }
});
