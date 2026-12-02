"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n";
import { langLabelFor, whisperQual } from "@/lib/tools.en";
import { decFor, logUi, sizeFor } from "@/lib/ui";
import { isSupportedMedia, minSec, readDuration } from "@/lib/media";
import { decodeToMono16Khz, fitCues } from "@/lib/whisper";
import type { Segment } from "@/lib/exporters";
import {
  DEMO_SEGMENTS, WHISPER_LANG_CODES, WHISPER_MODELS, langLabel,
  type ErrView, type ErrorCode, type FileInfo, type Job, type OptValues, type ToolPage,
} from "@/lib/tools";
import { MAX_LOG, SLOW_STALL_MS, clearStoredRun, defaults, extOf, persistRun, procSpeed, restoreRun, type LogEntry, type LogKind, type Phase, type RunApi, type RunResult, type RunTrack } from "./useToolRun";

type WorkerMsg = {
  type: "progress" | "done" | "error";
  stage?: "model" | "ready" | "transcription";
  progress?: number;
  segments?: Segment[];
  language?: string;
  message?: string;
};

export const cueCount = (tool: ToolPage, segs: Segment[], values: OptValues) =>
  tool.whisper?.kind === "subtitles" ? fitCues(segs, Number(values.lines) === 0 ? 1 : 2).length : segs.length;

const NO_CACHE = WHISPER_MODELS.map(() => false);

async function cachedModels(): Promise<boolean[]> {
  try {
    if (typeof caches === "undefined") return NO_CACHE;
    const store = await caches.open("transformers-cache");
    const urls = (await store.keys()).map((r) => r.url);
    return WHISPER_MODELS.map((m) => urls.some((u) => u.includes(`/${m}/`) && u.endsWith(".onnx")));
  } catch {
    return NO_CACHE;
  }
}

const short = (s: string) => (s.length > 64 ? `${s.slice(0, 63)}…` : s);

export function useWhisperRun(tool: ToolPage, locale: Locale = "es"): RunApi {
  const lg = logUi(locale);
  const dec = (n: number) => decFor(n, locale);
  const formatSizeEs = (b: number) => sizeFor(b, locale);
  const WHISPER_QUAL = whisperQual(locale);
  const [phase, setPhase] = useState<Phase>("idle");
  const [file, setFile] = useState<File | null>(null);
  const [info, setInfo] = useState<FileInfo | null>(null);
  const [values, setValues] = useState<OptValues>(() => defaults(tool));
  const [job, setJob] = useState<Job | null>(null);
  const [track, setTrack] = useState<RunTrack | null>(null);
  const [now, setNow] = useState(0);
  const [log, setLog] = useState<LogEntry[]>([]);
  const [result, setResult] = useState<RunResult | null>(null);
  const [error, setError] = useState<ErrView | null>(null);
  const [demo, setDemo] = useState(false);
  const [segs, setSegs] = useState<Segment[]>([]);
  const [lang, setLang] = useState<string | null>(null);
  const [cached, setCached] = useState<boolean[]>(NO_CACHE);
  const buf = useRef<LogEntry[]>([]);
  const seq = useRef(0);
  const shown = useRef(0);
  const token = useRef(0);
  const trackRef = useRef<RunTrack | null>(null);
  const jobRef = useRef<Job | null>(null);
  const worker = useRef<Worker | null>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const storageReady = useRef(false);
  const storageEnabled = useRef(true);
  const resume = useRef(false);
  const clearPending = useRef<Promise<void> | null>(null);

  const push = useCallback((k: LogKind, text: string) => {
    buf.current.push({ k, text, at: Date.now() });
    if (buf.current.length > MAX_LOG) buf.current.splice(0, buf.current.length - MAX_LOG);
    seq.current++;
  }, []);

  const flush = useCallback(() => {
    if (shown.current === seq.current) return;
    shown.current = seq.current;
    setLog(buf.current.slice());
  }, []);

  const upd = useCallback((fn: (t: RunTrack) => RunTrack) => {
    if (!trackRef.current) return;
    trackRef.current = fn(trackRef.current);
    setTrack(trackRef.current);
  }, []);

  const stopWorker = useCallback(() => {
    worker.current?.terminate();
    worker.current = null;
  }, []);

  const clearRun = useCallback(() => {
    token.current++;
    clearTimeout(openTimer.current);
    stopWorker();
    trackRef.current = null;
    setTrack(null);
  }, [stopWorker]);

  useEffect(() => {
    let live = true;
    void cachedModels().then((c) => {
      if (live) setCached(c);
    });
    return () => {
      live = false;
      token.current++;
      clearTimeout(openTimer.current);
      worker.current?.terminate();
      worker.current = null;
    };
  }, []);

  useEffect(() => {
    if (phase !== "processing" || demo) return;
    const iv = setInterval(() => {
      const t = trackRef.current;
      const jb = jobRef.current;
      const n = Date.now();
      if (t && jb && t.stage === 1 && t.slowAt == null && t.prep != null) {
        const speed = procSpeed(t, jb, n);
        const stalled = n - t.lastAt > SLOW_STALL_MS * 3;
        if (stalled || (n - t.prep > 20000 && speed > 0 && speed < 0.5)) {
          upd((x) => ({ ...x, slowAt: n }));
          push("warn", stalled ? lg.slowStalled60 : lg.pace(dec(speed)));
          push("cmt", lg.slowCmt);
        }
      }
      setNow(n);
      flush();
    }, 250);
    return () => clearInterval(iv);
  }, [phase, demo, flush, push, upd]);

  useEffect(() => {
    const estado = new URLSearchParams(window.location.search).get("estado");
    if (estado !== "2" && estado !== "3" && estado !== "4" && estado !== "5") return;
    const d = tool.demo;
    const jb = tool.job(d.info, d.values);
    const n = Date.now();
    setDemo(true);
    setInfo(d.info);
    setValues(d.values);
    setJob(jb);
    jobRef.current = jb;
    setNow(n);
    if (estado === "2" && jb) {
      const part = DEMO_SEGMENTS.slice(0, 4);
      const t: RunTrack = { stage: 1, loading: false, ratio: 0.4, t0: n - 14000, prep: n - 4400, lastAt: n, slowAt: null };
      trackRef.current = t;
      setTrack(t);
      setSegs(part);
      push("cmt", lg.received(d.info.name, formatSizeEs(d.info.size)));
      push("ok", lg.modelReady);
      push("cmt", tool.log.start);
      for (const s of part) push("out", `${minSec(s.start)} «${short(s.text)}»`);
      flush();
      setPhase("processing");
    } else if (estado === "5" && jb) {
      const t: RunTrack = { stage: 3, loading: false, ratio: 1, t0: n - 44500, prep: n - 34900, proc: n - 4500, fin: n, lastAt: n, slowAt: null };
      trackRef.current = t;
      setTrack(t);
      setSegs(DEMO_SEGMENTS);
      setLang("es");
      setResult({ blob: null, size: cueCount(tool, DEMO_SEGMENTS, d.values), elapsed: 44.5 });
      setPhase("processing");
    } else if (estado === "3" && jb) {
      const t: RunTrack = { stage: 3, loading: false, ratio: 1, t0: n - 44500, prep: n - 34900, proc: n - 4500, fin: n, lastAt: n, slowAt: null };
      trackRef.current = t;
      setTrack(t);
      setSegs(DEMO_SEGMENTS);
      setLang("es");
      setResult({ blob: null, size: cueCount(tool, DEMO_SEGMENTS, d.values), elapsed: 44.5 });
      setPhase("result");
    } else {
      const code = d.err ?? "NO_SPEECH_DETECTED";
      setError({ info: d.info, code, readSeconds: d.info.duration, ratio: code === "LOAD_FAILED" ? 0.41 : undefined });
      setPhase("error");
    }
  }, [tool, push, flush]);

  useEffect(() => {
    let live = true;
    if (new URLSearchParams(window.location.search).has("estado")) {
      storageEnabled.current = false;
      storageReady.current = true;
      return;
    }
    void restoreRun(tool.id).then((stored) => {
      if (!live) return;
      storageReady.current = true;
      if (!stored) return;
      const vals = { ...defaults(tool), ...stored.values };
      const src = stored.file instanceof File ? stored.file : null;
      setValues(vals);
      if (stored.phase === "processing") {
        if (!src || !stored.info || !tool.job(stored.info, vals)) {
          void clearStoredRun(tool.id);
          setPhase("idle");
          return;
        }
        setFile(src);
        setInfo(stored.info);
        resume.current = true;
        return;
      }
      setFile(src);
      setInfo(stored.info);
      if (stored.phase === "result" && stored.info && stored.result) {
        const jb = tool.job(stored.info, vals);
        if (!jb) {
          void clearStoredRun(tool.id);
          setPhase("idle");
          return;
        }
        setJob(jb);
        jobRef.current = jb;
        setResult(stored.result);
        setSegs(stored.segs ?? []);
        setLang(stored.lang ?? null);
        setPhase("result");
      } else if (stored.phase === "error" && stored.error) {
        setError(stored.error);
        setPhase("error");
      }
    });
    return () => { live = false; };
  }, [tool]);

  const storedSegs = phase === "result" ? segs : undefined;
  const storedLang = phase === "result" ? lang : undefined;
  useEffect(() => {
    if (!storageReady.current || !storageEnabled.current || demo || resume.current) return;
    void persistRun(tool.id, { phase, file, info, values, result: phase === "result" ? result : null, error, segs: storedSegs, lang: storedLang });
  }, [tool.id, phase, file, info, values, result, error, storedSegs, storedLang, demo]);

  const pick = useCallback(
    async (f: File) => {
      if (clearPending.current) await clearPending.current;
      storageEnabled.current = true;
      clearRun();
      setDemo(false);
      setSegs([]);
      setLang(null);
      const base = { name: f.name, size: f.size, ext: extOf(f.name) };
      if (!isSupportedMedia(f)) {
        const inf = { ...base, duration: Number.NaN };
        setFile(null);
        setInfo(inf);
        setError({ info: inf, code: "UNSUPPORTED_FORMAT", readSeconds: null });
        setPhase("error");
        return;
      }
      const duration = await readDuration(f);
      const nextInfo = { ...base, duration };
      setFile(f);
      setInfo(nextInfo);
      setResult(null);
      setError(null);
      setPhase("idle");
      void persistRun(tool.id, { phase: "idle", file: f, info: nextInfo, values, result: null, error: null });
    },
    [tool.id, values, clearRun],
  );

  const start = useCallback(async () => {
    if (!file || !info) return;
    const src = file;
    const inf = info;
    const vals = values;
    const jb = tool.job(inf, vals);
    if (!jb) return;
    clearRun();
    const my = token.current;
    const alive = () => token.current === my;
    const t0 = Date.now();
    const q = Number(vals.quality ?? 1);
    const code = WHISPER_LANG_CODES[Number(vals.lang) || 0] ?? "auto";
    buf.current = [];
    seq.current++;
    jobRef.current = jb;
    trackRef.current = { stage: 0, loading: true, ratio: 0, t0, lastAt: t0, slowAt: null };
    setTrack(trackRef.current);
    setJob(jb);
    setResult(null);
    setError(null);
    setSegs([]);
    setLang(null);
    setNow(t0);
    setPhase("processing");
    push("cmt", lg.received(inf.name, formatSizeEs(inf.size)));
    push("cmt", lg.decoding);
    push("cmd", `decode ${inf.name} --mono --rate 16000`);
    flush();

    const fail = (err: ErrorCode, msg: string, ratio?: number, readSeconds: number | null = null) => {
      if (!alive()) return;
      stopWorker();
      push("err", `${err} · ${msg}`);
      push("out", lg.netZeroErr);
      flush();
      setError({ info: inf, code: err, readSeconds, ratio });
      setPhase("error");
    };

    let audio: Float32Array;
    try {
      audio = await decodeToMono16Khz(src);
    } catch (err) {
      fail("DECODE_FAILED", err instanceof Error ? err.message : String(err));
      return;
    }
    if (!alive()) return;
    const secs = audio.length / 16000;
    push("ok", lg.audioReady(audio.length, dec(secs)));
    push("cmt", cached[q] ? lg.modelCached : lg.modelDownload(WHISPER_QUAL[q]?.mb ?? 150));
    push("cmd", `whisper load ${WHISPER_MODELS[q] ?? WHISPER_MODELS[1]} --lang ${code}`);
    upd((t) => ({ ...t, lastAt: Date.now() }));
    flush();

    let modelPct = 0;
    let ready = false;
    let lastStep = -1;
    let seen = 0;
    let langLogged = false;
    const w = new Worker(new URL("../lib/whisper.worker.ts", import.meta.url), { type: "module" });
    worker.current = w;
    w.onmessage = (ev: MessageEvent<WorkerMsg>) => {
      if (!alive()) return;
      const m = ev.data;
      if (m.type === "error") {
        const msg = m.message ?? "";
        fail(!ready ? "LOAD_FAILED" : /memory|allocation/i.test(msg) ? "OUT_OF_MEMORY" : "WHISPER_FAILED", msg, !ready ? modelPct / 100 : undefined);
        return;
      }
      if (m.language) {
        setLang(m.language);
        if (!langLogged) {
          langLogged = true;
          push("ok", lg.language(langLabelFor(vals, m.language, locale) ?? langLabel(vals, m.language)));
        }
      }
      if (m.type === "progress" && m.stage === "model") {
        modelPct = Math.max(modelPct, m.progress ?? 0);
        const step = Math.floor(modelPct / 20);
        if (step > lastStep) {
          lastStep = step;
          push("out", lg.modelPct(Math.round(modelPct)));
        }
        upd((t) => ({ ...t, lastAt: Date.now() }));
        return;
      }
      if (m.type === "progress" && m.stage === "ready") {
        ready = true;
        const n = Date.now();
        push("ok", lg.modelReadyIn(dec((n - t0) / 1000)));
        push("cmt", tool.log.start);
        push("cmd", `whisper transcribe --lang ${code} --timestamps`);
        upd((t) => ({ ...t, loading: false, stage: 1, prep: n, lastAt: n }));
        return;
      }
      if (m.type === "progress" && m.stage === "transcription") {
        const s = m.segments ?? [];
        for (const x of s.slice(seen)) push("out", `${minSec(x.start)} «${short(x.text)}»`);
        seen = s.length;
        setSegs(s.slice());
        upd((t) => ({ ...t, ratio: Math.max(t.ratio, Math.min(1, (m.progress ?? 0) / 100)), lastAt: Date.now() }));
        return;
      }
      if (m.type === "done") {
        stopWorker();
        const s = m.segments ?? [];
        upd((t) => ({ ...t, stage: 2, ratio: 1, proc: Date.now() }));
        if (!s.length) {
          fail("NO_SPEECH_DETECTED", "0 fragmentos con voz", undefined, Number.isFinite(inf.duration) ? inf.duration : secs);
          return;
        }
        const count = cueCount(tool, s, vals);
        const fin = Date.now();
        const elapsed = (fin - t0) / 1000;
        setSegs(s);
        upd((t) => ({ ...t, stage: 3, fin }));
        setResult({ blob: null, size: count, elapsed });
        push("ok", tool.log.done({ info: inf, values: vals, job: jb, outSize: count, elapsed, segs: s, lang: m.language ?? null }));
        push("out", lg.netZero);
        flush();
        openTimer.current = setTimeout(() => {
          if (alive()) setPhase("result");
        }, 3600);
      }
    };
    w.onerror = (e) => {
      if (!alive()) return;
      fail(ready ? "WHISPER_FAILED" : "LOAD_FAILED", e.message || "error en el proceso del modelo de voz", ready ? undefined : modelPct / 100);
    };
    w.postMessage({ audio, language: code, quality: q }, [audio.buffer as ArrayBuffer]);
  }, [file, info, values, tool, cached, clearRun, push, flush, upd, stopWorker]);

  useEffect(() => {
    if (!resume.current || !file || !info) return;
    resume.current = false;
    void start();
  }, [file, info, start]);

  const cancel = useCallback(() => {
    clearRun();
    setPhase("idle");
  }, [clearRun]);

  const reset = useCallback(() => {
    storageEnabled.current = false;
    clearRun();
    setDemo(false);
    setFile(null);
    setInfo(null);
    setJob(null);
    setResult(null);
    setError(null);
    setSegs([]);
    setLang(null);
    setValues(defaults(tool));
    setPhase("idle");
    const clearing = clearStoredRun(tool.id);
    clearPending.current = clearing;
    void clearing.then(() => {
      if (clearPending.current === clearing) clearPending.current = null;
      storageEnabled.current = true;
    });
  }, [tool, clearRun]);

  const openResult = useCallback(() => {
    clearTimeout(openTimer.current);
    setPhase("result");
  }, []);

  return { phase, file, info, values, setValues, job, track, now, log, result, error, demo, pick, start, cancel, reset, openResult, segs, lang, cached };
}
