"use client";

import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { cancelFFmpeg, runFFmpeg } from "@/lib/ffmpegRunner";
import { classifyFfmpegError, parseFfmpegTime } from "@/lib/ffmpegArgs";
import type { Locale } from "@/lib/i18n";
import { decFor, logUi, sizeFor } from "@/lib/ui";
import { isSupportedMedia, readDuration } from "@/lib/media";
import type { Segment } from "@/lib/exporters";
import type { ErrView, FileInfo, Job, OptValues, ToolPage } from "@/lib/tools";

export type Phase = "idle" | "processing" | "result" | "error";
export type LogKind = "cmd" | "out" | "cmt" | "ok" | "warn" | "err";
export interface LogEntry {
  k: LogKind;
  text: string;
  at: number;
}
export interface RunTrack {
  stage: 0 | 1 | 2 | 3;
  loading: boolean;
  ratio: number;
  t0: number;
  prep?: number;
  proc?: number;
  fin?: number;
  lastAt: number;
  slowAt: number | null;
}
export interface RunResult {
  blob: Blob | null;
  size: number;
  elapsed: number;
}

export interface StoredRun {
  phase: Phase;
  file: File | null;
  info: FileInfo | null;
  values: OptValues;
  result: RunResult | null;
  error: ErrView | null;
  segs?: Segment[];
  lang?: string | null;
}

export interface RunApi {
  phase: Phase;
  file: File | null;
  info: FileInfo | null;
  values: OptValues;
  setValues: Dispatch<SetStateAction<OptValues>>;
  job: Job | null;
  track: RunTrack | null;
  now: number;
  log: LogEntry[];
  result: RunResult | null;
  error: ErrView | null;
  demo: boolean;
  pick: (f: File) => Promise<void>;
  start: () => Promise<void>;
  cancel: () => void;
  reset: () => void;
  openResult: () => void;
  segs?: Segment[];
  lang?: string | null;
  cached?: boolean[];
}

export const MAX_LOG = 500;
export const SLOW_STALL_MS = 20000;

const RUN_DB = "freecrow-tool-state";
const RUN_STORE = "runs";

const openRunDb = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(RUN_DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(RUN_STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

export async function restoreRun(slug: string): Promise<StoredRun | null> {
  try {
    const db = await openRunDb();
    const value = await new Promise<StoredRun | null>((resolve, reject) => {
      const request = db.transaction(RUN_STORE).objectStore(RUN_STORE).get(slug);
      request.onsuccess = () => resolve((request.result as StoredRun | undefined) ?? null);
      request.onerror = () => reject(request.error);
    });
    db.close();
    return value;
  } catch {
    return null;
  }
}

export async function persistRun(slug: string, value: StoredRun): Promise<void> {
  try {
    const db = await openRunDb();
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(RUN_STORE, "readwrite");
      transaction.objectStore(RUN_STORE).put(value, slug);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
    db.close();
  } catch {}
}

export async function clearStoredRun(slug: string): Promise<void> {
  try {
    const db = await openRunDb();
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(RUN_STORE, "readwrite");
      transaction.objectStore(RUN_STORE).delete(slug);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
    db.close();
  } catch {}
}

export const defaults = (tool: ToolPage): OptValues =>
  Object.fromEntries(tool.opts.flatMap((o): [string, number | boolean][] => (o.kind === "time" ? [] : [[o.key, o.def]])));

const withRange = (tool: ToolPage, v: OptValues, duration: number): OptValues => {
  const out = { ...v };
  for (const o of tool.opts) if (o.kind === "time") out[o.key] = o.edge === "start" ? 0 : Number.isFinite(duration) ? duration : 0;
  return out;
};

export const extOf = (name: string) => (name.split(".").pop() ?? "").toLowerCase();

export function procSpeed(track: RunTrack, job: Job, now: number): number {
  if (track.stage < 1 || track.prep == null) return 0;
  const end = track.stage >= 2 && track.proc != null ? track.proc : now;
  const secs = (end - track.prep) / 1000;
  return secs > 0.5 ? (track.ratio * job.outSeconds) / secs : 0;
}

export function useToolRun(tool: ToolPage, locale: Locale = "es"): RunApi {
  const lg = logUi(locale);
  const dec = (n: number) => decFor(n, locale);
  const formatSizeEs = (b: number) => sizeFor(b, locale);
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
  const buf = useRef<LogEntry[]>([]);
  const seq = useRef(0);
  const shown = useRef(0);
  const token = useRef(0);
  const trackRef = useRef<RunTrack | null>(null);
  const jobRef = useRef<Job | null>(null);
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

  const clearRun = useCallback(() => {
    token.current++;
    clearTimeout(openTimer.current);
    trackRef.current = null;
    setTrack(null);
  }, []);

  useEffect(() => {
    if (phase !== "processing" || demo) return;
    const iv = setInterval(() => {
      const t = trackRef.current;
      const jb = jobRef.current;
      const n = Date.now();
      if (t && jb && t.stage === 1 && t.slowAt == null && t.prep != null) {
        const speed = procSpeed(t, jb, n);
        const stalled = n - t.lastAt > SLOW_STALL_MS;
        if (stalled || (n - t.prep > 8000 && speed > 0 && speed < 0.75)) {
          upd((x) => ({ ...x, slowAt: n }));
          push("warn", stalled ? lg.slowStalled20 : lg.pace(dec(speed)));
          push("cmt", lg.slowCmt);
        }
      }
      setNow(n);
      flush();
    }, 250);
    return () => clearInterval(iv);
  }, [phase, demo, flush, push, upd]);

  useEffect(
    () => () => {
      token.current++;
      clearTimeout(openTimer.current);
    },
    [],
  );

  useEffect(() => {
    const estado = new URLSearchParams(window.location.search).get("estado");
    if (estado !== "2" && estado !== "3" && estado !== "4") return;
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
      const t: RunTrack = { stage: 1, loading: false, ratio: 0.4, t0: n - 5000, prep: n - 2600, lastAt: n, slowAt: null };
      trackRef.current = t;
      setTrack(t);
      push("cmt", lg.received(d.info.name, formatSizeEs(d.info.size)));
      push("cmt", tool.log.start);
      push("cmd", `ffmpeg ${jb.args(`input.${d.info.ext}`, jb.outName).join(" ")}`);
      flush();
      setPhase("processing");
    } else if (estado === "3" && jb) {
      const t: RunTrack = { stage: 3, loading: false, ratio: 1, t0: n - 11400, prep: n - 8800, proc: n - 1400, fin: n, lastAt: n, slowAt: null };
      trackRef.current = t;
      setTrack(t);
      setResult({ blob: null, size: 1_100_000, elapsed: 11.4 });
      setPhase("result");
    } else {
      const code = d.err ?? "DECODE_FAILED";
      setError({ info: d.info, code, readSeconds: code === "DECODE_FAILED" ? 47 : Math.round(d.info.duration * 0.31) });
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
        setPhase("result");
      } else if (stored.phase === "error" && stored.error) {
        setError(stored.error);
        setPhase("error");
      }
    });
    return () => { live = false; };
  }, [tool]);

  useEffect(() => {
    if (!storageReady.current || !storageEnabled.current || demo || resume.current) return;
    void persistRun(tool.id, { phase, file, info, values, result: phase === "result" ? result : null, error, });
  }, [tool.id, phase, file, info, values, result, error, demo]);

  const pick = useCallback(
    async (f: File) => {
      if (clearPending.current) await clearPending.current;
      storageEnabled.current = true;
      clearRun();
      setDemo(false);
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
      const nextValues = withRange(tool, values, duration);
      const nextInfo = { ...base, duration };
      setFile(f);
      setInfo(nextInfo);
      setResult(null);
      setError(null);
      setValues(nextValues);
      setPhase("idle");
      void persistRun(tool.id, { phase: "idle", file: f, info: nextInfo, values: nextValues, result: null, error: null });
    },
    [tool, values, clearRun],
  );

  const start = useCallback(async () => {
    if (!file || !info) return;
    const jb = tool.job(info, values);
    if (!jb) return;
    clearRun();
    const my = token.current;
    const alive = () => token.current === my;
    const t0 = Date.now();
    const ffLog: string[] = [];
    let loaded = false;
    buf.current = [];
    seq.current++;
    jobRef.current = jb;
    trackRef.current = { stage: 0, loading: true, ratio: 0, t0, lastAt: t0, slowAt: null };
    setTrack(trackRef.current);
    setJob(jb);
    setResult(null);
    setError(null);
    setNow(t0);
    setPhase("processing");
    push("cmt", lg.received(info.name, formatSizeEs(info.size)));
    push("cmt", lg.loadingEngine);
    flush();
    const progress = (r: number) => upd((t) => ({ ...t, ratio: Math.max(t.ratio, Math.min(1, r)), lastAt: Date.now() }));
    try {
      const blob = await runFFmpeg(
        file,
        jb.outName,
        jb.args,
        (r) => {
          if (alive() && !(jb.outSeconds > 0)) progress(r);
        },
        {
          onLoaded: () => {
            if (!alive()) return;
            loaded = true;
            push("ok", lg.engineReady(dec((Date.now() - t0) / 1000)));
            push("cmt", lg.readNoUpload(tool.readLabel));
            upd((t) => ({ ...t, loading: false }));
          },
          onExec: (args) => {
            if (!alive()) return;
            const n = Date.now();
            push("out", lg.loadedInMemory(formatSizeEs(info.size)));
            push("cmt", tool.log.start);
            push("cmd", `ffmpeg ${args.join(" ")}`);
            upd((t) => ({ ...t, stage: 1, prep: n, lastAt: n }));
          },
          onEncoded: () => {
            if (alive()) upd((t) => ({ ...t, stage: 2, ratio: 1, proc: Date.now() }));
          },
          onLog: (m) => {
            if (!alive() || m === "Aborted()") return;
            ffLog.push(m);
            push(/error|invalid|missing|corrupt/i.test(m) ? "warn" : "out", m);
            const s = parseFfmpegTime(m);
            if (s != null && jb.outSeconds > 0) progress(s / jb.outSeconds);
          },
        },
      );
      if (!alive()) return;
      const fin = Date.now();
      const elapsed = (fin - t0) / 1000;
      upd((t) => ({ ...t, stage: 3, ratio: 1, proc: t.proc ?? fin, fin }));
      setResult({ blob, size: blob.size, elapsed });
      push("ok", tool.log.done({ info, values, job: jb, outSize: blob.size, elapsed }));
      push("out", lg.netZero);
      flush();
      openTimer.current = setTimeout(() => {
        if (alive()) setPhase("result");
      }, 3600);
    } catch (err) {
      if (!alive()) return;
      const code = classifyFfmpegError(err, ffLog, loaded);
      const times = ffLog.map(parseFfmpegTime).filter((x): x is number => x != null);
      const readSeconds = times.length ? jb.inputOffset + times[times.length - 1] : null;
      push("err", `${code} · ${err instanceof Error ? err.message : String(err)}`);
      push("out", lg.netZeroErr);
      flush();
      setError({ info, code, readSeconds });
      setPhase("error");
    }
  }, [file, info, values, tool, clearRun, push, flush, upd]);

  useEffect(() => {
    if (!resume.current || !file || !info) return;
    resume.current = false;
    void start();
  }, [file, info, start]);

  const cancel = useCallback(() => {
    clearRun();
    cancelFFmpeg();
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

  return { phase, file, info, values, setValues, job, track, now, log, result, error, demo, pick, start, cancel, reset, openResult };
}
