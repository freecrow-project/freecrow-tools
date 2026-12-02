"use client";

import { useEffect, useRef, useState, type CSSProperties, type DragEvent, type MouseEvent, type ReactNode } from "react";
import { sx } from "@/lib/sx";
import { faqPageJsonLd, jsonLd, softwareApplicationJsonLd } from "@/lib/seo";
import { baseName, minSec, parseClock, saveBlob, saveFile } from "@/lib/media";
import { MIME, exportAs, formatTimestamp, toDOCX, toSRT, toTXT, type ExportFormat, type Segment } from "@/lib/exporters";
import { fitCues } from "@/lib/whisper";
import {
  isTruncated,
  type DoneView, type ErrView, type OptValues, type ProcView, type ToolId, type WhisperUi,
} from "@/lib/tools";
import type { Locale } from "@/lib/i18n";
import { clockDecFor, decFor, shellLinks, shellUi, sizeFor } from "@/lib/ui";
import { errInfoFor, errorLabelFor, getToolPage, notSmaller as notSmallerFor, whisperQual } from "@/lib/tools.en";
import { toolNav } from "@/lib/tools";
import { LOG_KIND, POSE, scene, type Layout, type PoseKey } from "./shellStyle";
import { Ad, MONO, PageFrame, mask, useChrome } from "./SiteChrome";
import ToolBanner from "./ToolBanner";
import { procSpeed, useToolRun, type LogEntry } from "./useToolRun";
import { useWhisperRun } from "./useWhisperRun";

const pad2 = (n: number) => String(n).padStart(2, "0");
const clock = (t: number) => { const d = new Date(t); return [d.getHours(), d.getMinutes(), d.getSeconds()].map(pad2).join(":"); };
const clockMs = (t: number) => `${clock(t)}.${String(new Date(t).getMilliseconds()).padStart(3, "0")}`;
const preOf = (e: LogEntry) => (LOG_KIND[e.k][0] ? `${LOG_KIND[e.k][0]} ` : "");
const durLabel = (s: number) => (Number.isFinite(s) && s > 0 ? minSec(s) : "");
const HOW_IMG = ["/art/crow-pillo-carga.svg", "/art/crow-pillo-procesa.svg", "/art/crow-listo-ok.svg"];
const mmss = (s: number) => {
  const n = Math.max(0, Math.round(s));
  return `${pad2(Math.floor(n / 60))}:${pad2(n % 60)}`;
};
const cueRange = (s: Segment) => `${formatTimestamp(s.start, ",").slice(3)} → ${formatTimestamp(s.end, ",").slice(3)}`;
const cueLines = (values: OptValues) => (Number(values.lines) === 0 ? 1 : 2);

function scrollCentered(el: HTMLElement) {
  const z = parseFloat(document.documentElement.style.zoom) || 1;
  const r = el.getBoundingClientRect();
  const crow = 66 * z;
  const tail = 46 * z;
  const head = 124 * z;
  const m = Math.max(6 * z, (window.innerHeight - head - crow - r.height - tail) / 2);
  window.scrollTo({ top: Math.max(0, r.top + window.scrollY - (head + m + crow)), behavior: "smooth" });
}

function Perch({ pose, L }: { pose: PoseKey; L: Layout }) {
  const P = POSE[pose];
  const W = Math.round(L.perchW * P.s);
  const conf: ReactNode[] = [];
  if (pose === "done") {
    const cols = ["#3A40C4", "#F5A524", "var(--ink,#0F1222)", "#F5A524", "#3A40C4"];
    for (let i = 0; i < 16; i++) {
      const a = ((-168 + i * (156 / 15)) * Math.PI) / 180;
      const d = L.confD + ((i * 29) % 30);
      const style = {
        position: "absolute", left: "44%", top: "38%", width: i % 3 ? 6 : 8, height: i % 3 ? 10 : 8, borderRadius: i % 3 ? 2 : "50%", background: cols[i % 5],
        "--dx": `${Math.round(Math.cos(a) * d)}px`, "--dy": `${Math.round(Math.sin(a) * d * 0.42)}px`, "--r": `${(i % 2 ? 1 : -1) * (180 + i * 20)}deg`,
        animation: `fcConf ${1 + (i % 4) * 0.15}s cubic-bezier(.2,.7,.3,1) ${0.25 + i * 0.015}s both`,
      } as CSSProperties;
      conf.push(<span key={i} style={style} />);
    }
  }
  return (
    <div
      key={`perch-${pose}`}
      aria-hidden
      style={{ position: "absolute", zIndex: 3, right: L.perchR, top: -Math.round(W * P.foot) + 1, width: W, height: W, pointerEvents: "none", animation: "fcPop .45s cubic-bezier(.2,.8,.3,1) both", transformOrigin: `50% ${P.foot * 100}%` }}
    >
      <div style={{ width: "100%", height: "100%", animation: P.anim, transformOrigin: `50% ${P.foot * 100}%` }}>
        <img src={P.src} alt="" style={{ width: "100%", height: "100%", display: "block", filter: "var(--crow,none)", transform: P.flip ? "scaleX(-1)" : "none" }} />
      </div>
      {conf}
    </div>
  );
}

function Bubble({ text, pose, L, mob }: { text: string; pose: PoseKey; L: Layout; mob: boolean }) {
  const P = POSE[pose];
  const W = Math.round(L.perchW * P.s);
  const right = L.perchR + Math.round(W * (1 - P.bx)) + 10;
  return (
    <div role="status" style={{ position: "absolute", zIndex: 4, right, bottom: "100%", marginBottom: 14, width: "max-content", maxWidth: L.bubMax, pointerEvents: "none" }}>
      <div
        key={text}
        style={{ position: "relative", padding: mob ? "7px 11px" : "8px 13px", borderRadius: 13, background: "var(--surface,#FFFFFF)", border: "1px solid var(--line2,#C9CEDB)", boxShadow: "0 12px 24px -18px var(--shadow,rgba(15,18,34,.28))", fontSize: L.bubFont, fontWeight: 700, lineHeight: 1.35, color: "var(--ink,#0F1222)", whiteSpace: mob ? "normal" : "nowrap", animation: "fcIn .35s ease-out both" }}
      >
        {text}
        <span style={{ position: "absolute", right: -6, bottom: 10, width: 10, height: 10, background: "var(--surface,#FFFFFF)", borderTop: "1px solid var(--line2,#C9CEDB)", borderRight: "1px solid var(--line2,#C9CEDB)", transform: "rotate(45deg)" }} />
      </div>
    </div>
  );
}

function TimeField({ label, value, max, flex, onCommit, locale }: { label: string; value: number; max: number; flex: string; onCommit: (v: number) => void; locale: Locale }) {
  const clockDec = (n: number) => clockDecFor(n, locale);
  const commit = (el: HTMLInputElement) => {
    const v = parseClock(el.value);
    if (Number.isFinite(v)) onCommit(Math.min(Math.max(0, v), Number.isFinite(max) && max > 0 ? max : v));
    else el.value = clockDec(value);
  };
  return (
    <label style={sx(`display:flex;flex-direction:column;gap:6px;flex:${flex};min-width:0;`)}>
      <span style={sx("font-size:13px;font-weight:700;color:var(--ink2,#3B4157);")}>{label}</span>
      <input
        key={value}
        type="text"
        inputMode="decimal"
        defaultValue={clockDec(value)}
        onBlur={(e) => commit(e.currentTarget)}
        onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
        style={sx("appearance:none;width:100%;height:44px;padding:0 14px;border:1px solid var(--line2,#C9CEDB);border-radius:11px;background:var(--surface,#FFFFFF);font-family:inherit;font-size:15px;font-weight:600;color:var(--ink,#0F1222);font-variant-numeric:tabular-nums;")}
      />
    </label>
  );
}

export default function ToolShell({ id, canonicalPath, locale = "es" }: { id: ToolId; canonicalPath: string; locale?: Locale }) {
  const tool = getToolPage(id, locale);
  const nav = toolNav(id, locale);
  const u = shellUi(locale);
  const SITE = shellLinks(locale);
  const WHISPER_QUAL = whisperQual(locale);
  const NOT_SMALLER = notSmallerFor(locale);
  const formatSizeEs = (b: number) => sizeFor(b, locale);
  const useRun = tool.engine === "whisper" ? useWhisperRun : useToolRun;
  const r = useRun(tool, locale);
  const ch = useChrome(id);
  const { mob, desk, L } = ch;
  const [msgN, setMsgN] = useState(0);
  const [drag, setDrag] = useState(false);
  const [faq, setFaq] = useState(0);
  const [logOpen, setLogOpen] = useState(true);
  const [logCopied, setLogCopied] = useState(false);
  const [copied, setCopied] = useState(false);
  const [dl, setDl] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  const timers = useRef<{ dl?: ReturnType<typeof setTimeout>; log?: ReturnType<typeof setTimeout>; cp?: ReturnType<typeof setTimeout> }>({});

  useEffect(() => {
    const mi = setInterval(() => setMsgN((n) => n + 1), 3400);
    const t = timers.current;
    return () => {
      clearInterval(mi);
      clearTimeout(t.dl);
      clearTimeout(t.log);
      clearTimeout(t.cp);
    };
  }, []);

  const cardRef = useRef<HTMLElement>(null);
  const seenPhase = useRef(false);
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
  }, []);
  useEffect(() => {
    if (r.phase === "idle") {
      if (!seenPhase.current) return;
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    seenPhase.current = true;
    const el = cardRef.current;
    if (!el) return;
    const id = requestAnimationFrame(() => {
      if (r.phase === "processing") scrollCentered(el);
      else window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - 280 * (parseFloat(document.documentElement.style.zoom) || 1)), behavior: "smooth" });
    });
    return () => cancelAnimationFrame(id);
  }, [r.phase]);

  const wh = tool.whisper;
  const segs = r.segs ?? [];
  const isIdle = r.phase === "idle";
  const isProc = r.phase === "processing" && !!(r.track && r.job && r.info);
  const isDone = r.phase === "result" && !!(r.result && r.job && r.info);
  const isErr = r.phase === "error" && !!r.error;
  const info = r.info;
  const t = r.track;
  const jb = r.job;
  const now = r.now;
  const stage = t?.stage ?? 0;
  const finished = isProc && stage === 3;
  useEffect(() => {
    if (!finished) return;
    const el = cardRef.current;
    if (!el) return;
    const z = parseFloat(document.documentElement.style.zoom) || 1;
    const id = requestAnimationFrame(() => {
      window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - 280 * z), behavior: "smooth" });
    });
    return () => cancelAnimationFrame(id);
  }, [finished]);

  const pctX = !t ? 0 : stage === 3 ? 100 : stage === 2 ? 96 : stage === 1 ? 15 + 77 * t.ratio : t.loading ? 10 * (1 - Math.exp(-(now - t.t0) / 3000)) : 12;
  const pct = finished ? 100 : Math.min(99, Math.floor(pctX));
  const doneSeconds = t && jb ? t.ratio * jb.outSeconds : 0;
  const speed = t && jb ? procSpeed(t, jb, now) : 0;
  const elapsed = t ? ((t.fin ?? now) - t.t0) / 1000 : 0;
  const left = !t ? null : stage === 3 ? 0 : stage === 2 ? 1 : stage === 1 && t.prep != null && t.ratio > 0.02 ? (((now - t.prep) / 1000) * (1 - t.ratio)) / t.ratio + 1 : null;
  const slow = isProc && !!t?.slowAt && !finished;
  const pv: ProcView | null = info && jb ? { info, values: r.values, job: jb, doneSeconds, speed, segs } : null;
  const dv: DoneView | null = info && jb && r.result ? { info, values: r.values, job: jb, outSize: r.result.size, elapsed: r.result.elapsed, segs, lang: r.lang } : null;
  const ev: ErrView | null = r.error;

  const fileMeta = info ? [durLabel(info.duration), formatSizeEs(info.size), info.ext.toUpperCase()].filter(Boolean).join(" · ") : "";

  const runDetail = !t ? "" : stage === 0 ? (t.loading ? u.loadingProc : u.readFromDisk(tool.readLabel))
    : stage === 1 ? (pv ? tool.runProc(pv) : "")
    : stage === 2 ? tool.runFin
    : `${u.allDone} · ${dv ? tool.doneShort(dv) : ""}${r.demo ? "" : ` · ${tool.opening}`}`;

  const poseKey: PoseKey = isIdle ? "idle" : isErr ? "think" : isDone ? "done" : (["prep", "proc", "fin", "done"] as const)[stage];
  const msgs = isIdle ? tool.msg.idle : isErr && ev ? tool.msg.error(ev) : (finished || isDone) && dv ? tool.msg.done(dv) : stage === 1 && slow ? tool.msg.slow : [tool.msg.prep, tool.msg.proc, tool.msg.fin][Math.min(2, stage)];
  const msgText = msgs[msgN % msgs.length];

  const showLog = isProc && !finished;
  const entries = r.log;
  const lastE = entries[entries.length - 1];
  const tsFmt = L.logWide ? clockMs : clock;
  const logText = () => entries.map((e) => `${clockMs(e.at)}  ${preOf(e)}${e.text}`).join("\n");

  useEffect(() => {
    const el = logRef.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [entries, logOpen, showLog]);

  const title = isProc ? (finished ? `${tool.tabTitle.fin} · ${nav.name} · FreeCrow` : `${pct}${locale === "en" ? "%" : " %"} · ${tool.tabTitle.run} · FreeCrow`) : isDone ? `${tool.tabTitle.done} · FreeCrow` : isErr ? `${u.errorTitle} · ${nav.name} · FreeCrow` : `${nav.name} · FreeCrow`;
  useEffect(() => {
    if (document.title !== title) document.title = title;
  }, [title]);

  const flash = (key: string) => {
    setDl(key);
    clearTimeout(timers.current.dl);
    timers.current.dl = setTimeout(() => setDl(""), 1800);
  };
  const setVal = (key: string, v: number | boolean) => r.setValues((o: OptValues) => (o[key] === v ? o : { ...o, [key]: v }));
  const go = (fn: () => void) => (e: MouseEvent) => { e.preventDefault(); fn(); };
  const onDrop = (e: DragEvent) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files?.[0]; if (f) void r.pick(f); };

  const quickIdx = Number(r.values[tool.quick.opt] ?? 0);
  const qn = tool.quick.items[quickIdx] ?? tool.quick.items[0];
  const qCached = !!wh && !!r.cached?.[quickIdx];
  const qChip = qCached ? u.alreadySaved : qn[0];
  const qText = wh ? u.qWhisper(WHISPER_QUAL[quickIdx], wh.unit) : qn[1];
  const qChipCss = !wh || qCached ? "background:var(--priTint,#E8E9F9);color:var(--priText,#3A40C4);" : "background:var(--sunk,#EEF0F6);color:var(--ink2,#3B4157);";
  const readyJob = isIdle && r.file && info ? tool.job(info, r.values) : null;
  const ua = typeof navigator === "undefined" ? "" : navigator.userAgent;
  const ei = ev ? errInfoFor(tool, ev.code, locale) : null;
  const errCode = ev ? errorLabelFor(ev, locale) : "";
  const errTech = entries.slice(-10).map((e) => `${preOf(e)}${e.text}`).join("\n");
  const bugHref = `mailto:bugs@freecrow.com?subject=${encodeURIComponent(u.mailSubject(errCode, nav.name))}&body=${encodeURIComponent(`Herramienta: ${nav.name}\nCódigo: ${errCode}\nNavegador: ${ua}\n\nRegistro técnico (sin datos de tu archivo):\n${errTech}\n\nQué estabas haciendo:\n`)}`;
  const errBar = ev && ev.ratio != null ? Math.min(100, ev.ratio * 100) : ev && ev.readSeconds != null && Number.isFinite(ev.info.duration) && ev.info.duration > 0 ? Math.min(100, (ev.readSeconds / ev.info.duration) * 100) : 0;
  const errReadText = ev && ei?.readText ? ei.readText(ev) : ev && ev.readSeconds != null && Number.isFinite(ev.info.duration) ? u.readOf(minSec(ev.readSeconds), minSec(ev.info.duration), isTruncated(ev)) : "";
  const errRead = ei?.read ?? tool.errRead;
  const retry = () => { if (ei?.again && r.file) void r.start(); else r.reset(); };
  const noteSub = tool.note[isProc ? "processing" : isDone ? "result" : isErr ? "error" : "idle"];
  const linkCss = "display:flex;align-items:center;gap:10px;height:48px;padding:0 6px;font-size:16px;font-weight:700;color:var(--ink,#0F1222);text-decoration:underline;text-decoration-color:var(--line2,#C9CEDB);text-underline-offset:6px;";
  const arrow = mask("/art/i-arrow-ink.svg", "display:block;width:17px;height:17px;background:currentColor;");
  const speedX = dv ? dv.job.outSeconds / Math.max(1, Math.round(dv.elapsed)) : 0;
  const notSmaller = !!tool.notSmaller && !!dv && dv.outSize >= dv.info.size;

  const timestamps = r.values.timestamps !== false;
  const lineCols = wh?.kind === "subtitles" ? (mob ? "minmax(0,1fr)" : "100px minmax(0,1fr)") : timestamps ? (mob ? "44px minmax(0,1fr)" : "52px minmax(0,1fr)") : "minmax(0,1fr)";
  const lineTs = (s: Segment) => (wh?.kind === "subtitles" ? `${mmss(s.start)} → ${mmss(s.end)}` : timestamps ? mmss(s.start) : "");
  const cues = wh?.kind === "subtitles" ? fitCues(segs, cueLines(r.values)) : [];
  const exportOpts = { timestamps, language: r.lang ?? undefined };
  const outBase = info ? baseName(info.name) : "freecrow";
  const saveFmt = (key: ExportFormat) => {
    const src = wh?.kind === "subtitles" ? cues : segs;
    if (!src.length) return;
    if (key === "docx") saveBlob(`${outBase}.docx`, toDOCX(src, exportOpts));
    else saveFile(`${outBase}.${key}`, exportAs(key, src, exportOpts), MIME[key]);
  };
  const copyText = () => {
    const text = wh?.kind === "subtitles" ? toSRT(cues) : toTXT(segs, { timestamps });
    navigator.clipboard?.writeText(text).catch(() => undefined);
    setCopied(true);
    clearTimeout(timers.current.cp);
    timers.current.cp = setTimeout(() => setCopied(false), 1800);
  };
  const dlCols = desk && tool.dlColsDesk ? tool.dlColsDesk : wh && mob ? "repeat(2,minmax(0,1fr))" : L.dlCols;

  return (
    <PageFrame ch={ch} locale={locale} cur={id} here={canonicalPath} label={`${nav.name} · ${r.phase}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(softwareApplicationJsonLd(id, canonicalPath, locale)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqPageJsonLd(tool.faqs, locale)) }} />
        <main style={sx("min-width:0;")}>
          <section style={sx(`padding-top:${L.heroTop};position:relative;`)}>
            <h1 style={sx(`margin:0;font-size:min(${L.h1},calc((100vw - 40px)/11));line-height:.98;letter-spacing:-0.045em;font-weight:800;white-space:pre;`)}>
              {tool.h1[0]}<span style={sx("box-shadow:inset 0 -0.26em 0 var(--mark,rgba(245,165,36,.42));")}>{tool.h1[1]}</span>{tool.h1[2]}
            </h1>
            <p style={sx(`margin:22px 0 0;font-size:${L.sub};line-height:1.5;color:var(--ink2,#3B4157);max-width:${L.subMax};text-wrap:pretty;`)}>{tool.sub}</p>
          </section>

          <section ref={cardRef} style={sx(`position:relative;margin-top:${L.cardTop};`)}>
            <Perch pose={poseKey} L={L} />
            {!isDone && <Bubble text={msgText} pose={poseKey} L={L} mob={mob} />}
            <div style={sx(`position:relative;z-index:2;background:var(--surface,#FFFFFF);border:1px solid var(--line,#E1E4EE);border-radius:24px;padding:${L.cardPad};box-shadow:0 1px 0 var(--line,#E1E4EE),0 34px 70px -36px var(--shadow,rgba(15,18,34,.28));`)}>

              <div key={r.phase + (finished ? "-f" : "")} style={{ animation: "fcPhase .5s cubic-bezier(.2,.8,.3,1) both" }}>
              {isIdle && (
                <>
                  <div
                    onClick={() => fileRef.current?.click()}
                    onDragOver={(e) => { e.preventDefault(); if (!drag) setDrag(true); }}
                    onDragLeave={() => setDrag(false)}
                    onDrop={onDrop}
                    className="fch-drop"
                    style={sx(`border:2px dashed ${drag ? "#3A40C4" : "var(--line2,#C9CEDB)"};background:${drag ? "var(--priTint,#E8E9F9)" : "var(--sunk,#EEF0F6)"};border-radius:16px;min-height:${L.dropH};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:18px;text-align:center;cursor:pointer;transition:background .15s,border-color .15s;`)}
                  >
                    <span style={sx("width:48px;height:48px;border-radius:50%;background:var(--pri,#3A40C4);display:grid;place-items:center;box-shadow:0 10px 24px -12px rgba(58,64,196,.8);")}>
                      <span style={mask("/art/i-upload-ink.svg", "display:block;width:22px;height:22px;background:#FFFFFF;")} />
                    </span>
                    <div style={sx(`font-size:${L.dzTitle};font-weight:800;letter-spacing:-0.02em;`)}>{drag ? u.dropActive : info && r.file ? info.name : mob ? tool.dropMobile : tool.drop}</div>
                    <div style={sx("display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center;")}>
                      <span style={sx("height:42px;padding:0 16px;border-radius:11px;background:var(--ink,#0F1222);color:var(--inv,#F7F8FC);display:flex;align-items:center;font-weight:700;font-size:15px;white-space:nowrap;")}>{u.choose}</span>
                      <a href="?estado=2" onClick={(e) => e.stopPropagation()} className="fch-out" style={sx("height:42px;padding:0 14px;display:flex;align-items:center;white-space:nowrap;border-radius:11px;border:1px solid var(--line2,#C9CEDB);background:var(--surface,#FFFFFF);color:var(--ink,#0F1222);font-size:15px;font-weight:700;text-decoration:none;")}>{u.tryExample}</a>
                    </div>
                    <div style={sx(`${MONO}font-size:12px;line-height:1.6;color:var(--ink3,#5F6579);max-width:520px;`)}>{info && r.file ? fileMeta : tool.formats}</div>
                    <input
                      type="file"
                      ref={fileRef}
                      onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void r.pick(f); }}
                      accept={tool.accept}
                      style={sx("display:none;")}
                    />
                  </div>
                  <div style={sx(`margin-top:${L.optTop};display:flex;flex-wrap:wrap;align-items:flex-end;gap:14px 18px;`)}>
                    {tool.opts.map((o) => {
                      if (o.kind === "time") {
                        if (!info || !r.file) return null;
                        return <TimeField key={o.key} label={o.label} value={Number(r.values[o.key]) || 0} max={info.duration} flex={L.optSegS} onCommit={(v) => setVal(o.key, v)} locale={locale} />;
                      }
                      if (o.kind === "sel") {
                        const v = Number(r.values[o.key] ?? o.def);
                        return (
                          <label key={o.key} style={sx(`display:flex;flex-direction:column;gap:6px;flex:${L.optSel};min-width:0;`)}>
                            <span style={sx("font-size:13px;font-weight:700;color:var(--ink2,#3B4157);")}>{o.label}</span>
                            <span style={sx("position:relative;display:block;")}>
                              {o.icon && <span style={mask(o.icon, "position:absolute;left:13px;top:14px;width:16px;height:16px;pointer-events:none;background:var(--ink3,#5F6579);")} />}
                              <select value={String(v)} onChange={(e) => setVal(o.key, +e.target.value)} style={sx(`appearance:none;width:100%;height:44px;padding:0 36px 0 ${o.icon ? "38px" : "14px"};border:1px solid var(--line2,#C9CEDB);border-radius:11px;background:var(--surface,#FFFFFF);font-size:15px;font-weight:600;color:var(--ink,#0F1222);cursor:pointer;`)}>
                                {o.items.map((l, k) => <option key={k} value={String(k)}>{l}</option>)}
                              </select>
                              <span style={mask("/art/i-chev-ink.svg", "position:absolute;right:13px;top:14px;width:15px;height:15px;pointer-events:none;background:var(--ink,#0F1222);")} />
                            </span>
                          </label>
                        );
                      }
                      if (o.kind === "seg") {
                        const v = Number(r.values[o.key] ?? o.def);
                        const flex = o.size === "wide" ? (mob ? L.optSeg : "1 1 340px") : o.size ? L.optSegS : L.optSeg;
                        return (
                          <div key={o.key} style={sx(`display:flex;flex-direction:column;gap:6px;flex:${flex};min-width:0;`)}>
                            <span style={sx("font-size:13px;font-weight:700;color:var(--ink2,#3B4157);")}>{o.label}</span>
                            <div style={sx("display:flex;gap:3px;padding:3px;height:44px;border:1px solid var(--line2,#C9CEDB);border-radius:11px;background:var(--sunk,#EEF0F6);")}>
                              {o.items.map((l, k) => (
                                <button
                                  key={k}
                                  onClick={() => setVal(o.key, k)}
                                  aria-pressed={v === k}
                                  style={sx(`flex:1;border:0;border-radius:8px;background:${v === k ? "var(--surface,#FFFFFF)" : "transparent"};color:${v === k ? "var(--ink,#0F1222)" : "var(--ink3,#5F6579)"};box-shadow:${v === k ? "0 1px 2px rgba(15,18,34,.14), 0 0 0 1px var(--line,#E1E4EE)" : "none"};font-size:14px;font-weight:700;cursor:pointer;padding:0 8px;white-space:nowrap;`)}
                                >
                                  {l}
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      }
                      const on = Boolean(r.values[o.key] ?? o.def);
                      return (
                        <button key={o.key} onClick={() => setVal(o.key, !on)} aria-pressed={on} style={sx(`display:flex;align-items:center;gap:10px;height:44px;background:none;border:0;padding:0 4px;cursor:pointer;color:var(--ink,#0F1222);font-size:15px;font-weight:600;flex:${L.optTog};`)}>
                          <span style={sx(`width:44px;height:26px;border-radius:999px;background:${on ? "#3A40C4" : "var(--line2,#C9CEDB)"};position:relative;transition:background .2s;flex:none;`)}>
                            <span style={sx(`position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#FFFFFF;box-shadow:0 1px 3px rgba(15,18,34,.35);transform:${on ? "translateX(18px)" : "none"};transition:transform .2s;`)} />
                          </span>
                          {o.label}
                        </button>
                      );
                    })}
                    {readyJob ? (
                      <button onClick={() => void r.start()} className="fch-pri" style={sx(`margin-left:auto;display:flex;align-items:center;justify-content:center;gap:10px;height:48px;padding:0 24px;border:0;border-radius:13px;background:var(--pri,#3A40C4);color:#FFFFFF;font-size:17px;font-weight:800;letter-spacing:-0.01em;cursor:pointer;width:${L.ctaW};`)}>
                        {tool.cta}<span style={mask("/art/i-arrow-ink.svg", "display:block;width:18px;height:18px;background:#FFFFFF;")} />
                      </button>
                    ) : (
                      <button aria-disabled="true" title={tool.ctaIdleTitle} style={sx(`margin-left:auto;display:flex;align-items:center;justify-content:center;gap:10px;height:48px;padding:0 24px;border:0;border-radius:13px;background:var(--line,#E1E4EE);color:var(--ink3,#5F6579);font-size:17px;font-weight:800;letter-spacing:-0.01em;cursor:not-allowed;width:${L.ctaW};`)}>
                        {tool.cta}<span style={mask("/art/i-arrow-ink.svg", "display:block;width:18px;height:18px;background:var(--ink3,#5F6579);")} />
                      </button>
                    )}
                  </div>
                  <div style={sx("margin-top:10px;display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;font-size:14.5px;line-height:1.5;color:var(--ink2,#3B4157);")}>
                    <span style={sx(`${MONO}font-size:12px;font-weight:700;padding:3px 9px;border-radius:8px;${qChipCss}white-space:nowrap;`)}>{qChip}</span>
                    <span style={sx("flex:1 1 260px;min-width:0;text-wrap:pretty;")}>{qText}</span>
                  </div>
                </>
              )}

              {isProc && (
                <div style={sx(`position:relative;aspect-ratio:${L.bannerAR};`)}>
                  <ToolBanner tool={id} locale={locale} />
                </div>
              )}

              {isProc && info && (
                <>
                  <div style={sx("margin-top:16px;display:flex;align-items:center;gap:12px;")}>
                    <div style={sx("flex:1;min-width:0;display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 12px;")}>
                      <span style={sx(`font-size:${L.pctFont};font-weight:800;letter-spacing:-0.045em;line-height:1;font-variant-numeric:tabular-nums;`)}>{pct} %</span>
                      <span style={sx("font-size:17px;font-weight:800;letter-spacing:-0.015em;")}>{[u.stages[0], tool.procLabel, u.stages[1], u.stages[2]][stage]}</span>
                      <span style={sx(`${MONO}min-width:0;font-size:12.5px;line-height:1.5;color:var(--ink3,#5F6579);`)}>{runDetail}</span>
                    </div>
                    {!finished && (
                      <a href={nav.route} onClick={go(r.cancel)} className="fch-out" style={sx("flex:none;height:38px;padding:0 14px;display:flex;align-items:center;border-radius:10px;border:1px solid var(--line2,#C9CEDB);background:var(--surface,#FFFFFF);font-size:14px;font-weight:600;color:var(--ink2,#3B4157);text-decoration:none;")}>Cancelar</a>
                    )}
                    {finished && (
                      <a href={nav.route} onClick={go(r.openResult)} className="fch-pri" style={sx("flex:none;display:flex;align-items:center;gap:9px;height:42px;padding:0 16px;border-radius:11px;background:var(--pri,#3A40C4);color:#FFFFFF;font-size:15px;font-weight:800;text-decoration:none;")}>
                        {tool.viewResult}<span style={mask("/art/i-arrow-ink.svg", "display:block;width:16px;height:16px;background:#FFFFFF;")} />
                      </a>
                    )}
                  </div>
                  <div role="progressbar" aria-label={tool.progressAria} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} style={sx("margin-top:12px;height:10px;border-radius:999px;background:var(--line,#E1E4EE);overflow:hidden;")}>
                    <div style={sx(`position:relative;height:100%;width:${pctX.toFixed(2)}%;border-radius:999px;background:var(--pri,#3A40C4);transition:width .25s linear;overflow:hidden;`)}>
                      {!finished && <span style={sx("position:absolute;inset:0;background-image:repeating-linear-gradient(135deg,rgba(255,255,255,.24) 0 10px,transparent 10px 20px);background-size:28.28px 28.28px;animation:fcStripe .9s linear infinite;")} />}
                    </div>
                  </div>
                  <div style={sx(`${MONO}margin-top:10px;display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:4px 20px;font-size:12.5px;line-height:1.5;color:var(--ink3,#5F6579);`)}>
                    <span style={sx("min-width:0;")}><strong style={sx("font-family:'Schibsted Grotesk',system-ui,sans-serif;font-size:14.5px;font-weight:700;color:var(--ink,#0F1222);")}>{info.name}</strong>{` · ${fileMeta}${tool.procMeta(r.values)}`}</span>
                    <span style={sx("display:flex;flex-wrap:wrap;gap:2px 16px;color:var(--ink2,#3B4157);")}>
                      <span>{u.elapsed} <strong style={sx("color:var(--ink,#0F1222);")}>{minSec(elapsed)}</strong></span>
                      <span>{u.remaining} <strong style={sx("color:var(--ink,#0F1222);")}>{finished ? "0:00" : left == null ? "—" : left < 4 ? u.fewSeconds : `≈ ${minSec(left)}`}</strong></span>
                    </span>
                  </div>
                  {slow && (
                    <div role="status" style={sx("margin-top:12px;padding:10px 14px;border-radius:12px;border:1px solid rgba(245,165,36,.75);background:rgba(245,165,36,.12);display:flex;gap:10px;align-items:flex-start;")}>
                      <span aria-hidden="true" style={sx(`width:22px;height:22px;border-radius:50%;background:#F5A524;color:#0F1222;display:grid;place-items:center;flex:none;${MONO}font-size:12px;font-weight:700;`)}>!</span>
                      <div style={sx("display:flex;flex-direction:column;gap:3px;min-width:0;font-size:13.5px;line-height:1.45;color:var(--ink2,#3B4157);text-wrap:pretty;")}>
                        <span><strong style={sx("color:var(--ink,#0F1222);")}>{u.slow1}</strong>{u.slow2}</span>
                        <span>{u.slow3}<a href="mailto:help@freecrow.com" style={sx("font-weight:700;")}>help@freecrow.com</a>.</span>
                      </div>
                    </div>
                  )}
                </>
              )}

              {isDone && dv && (
                <div style={sx("display:flex;align-items:center;gap:12px;flex-wrap:wrap;")}>
                  <span style={sx("width:42px;height:42px;border-radius:50%;background:var(--pri,#3A40C4);display:grid;place-items:center;flex:none;")}>
                    <span style={mask("/art/i-check-ink.svg", "display:block;width:20px;height:20px;background:#FFFFFF;")} />
                  </span>
                  <div style={sx("flex:1;min-width:200px;")}>
                    <div style={sx(`font-size:${L.doneTitle};font-weight:800;letter-spacing:-0.025em;line-height:1.15;`)}>{tool.doneTitle}</div>
                    <div style={sx(`${MONO}font-size:12px;line-height:1.5;color:var(--ink3,#5F6579);margin-top:3px;`)}>{tool.doneMeta(dv)}</div>
                  </div>
                  <a href={nav.route} onClick={go(r.reset)} className="fch-out" style={sx(`display:inline-flex;flex:none;margin-left:auto;align-items:center;justify-content:center;gap:8px;height:42px;padding:0 16px;border:1px solid var(--line2,#C9CEDB);border-radius:11px;background:var(--surface,#FFFFFF);color:var(--ink,#0F1222);font-size:14.5px;font-weight:600;text-decoration:none;white-space:nowrap;width:${L.againW};transition:border-color .15s,color .15s;`)}>
                    <span style={mask("/art/i-upload-ink.svg", "display:block;width:15px;height:15px;flex:none;background:currentColor;")} />
                    {tool.again}
                  </a>
                </div>
              )}
              {isDone && dv && (
                <div style={sx("margin-top:14px;display:flex;flex-direction:column;gap:6px;")}>
                  <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={100} style={sx("height:8px;border-radius:999px;background:var(--pri,#3A40C4);")} />
                  <span style={sx(`${MONO}font-size:12.5px;line-height:1.5;color:var(--ink2,#3B4157);`)}>
                    {u.doneIn(minSec(dv.elapsed))}
                    {speedX > 1 ? u.fasterThan(tool.speedWord ?? u.speedDefault, decFor(speedX, locale)) : ""}
                  </span>
                </div>
              )}

              {isErr && ev && (
                <div style={sx("display:flex;align-items:center;gap:12px;flex-wrap:wrap;")}>
                  <span aria-hidden="true" style={sx(`width:42px;height:42px;border-radius:50%;background:#F5A524;color:#0F1222;display:grid;place-items:center;flex:none;${MONO}font-size:20px;font-weight:700;line-height:1;`)}>!</span>
                  <div style={sx("flex:1;min-width:200px;")}>
                    <div role="alert" style={sx(`font-size:${L.doneTitle};font-weight:800;letter-spacing:-0.025em;line-height:1.15;text-wrap:balance;`)}>{ei?.title ?? tool.errTitle}</div>
                    <div style={sx(`${MONO}font-size:12px;line-height:1.5;color:var(--ink3,#5F6579);margin-top:3px;`)}>{[ev.info.name, formatSizeEs(ev.info.size), ev.info.ext.toUpperCase()].filter(Boolean).join(" · ")}</div>
                  </div>
                </div>
              )}

              {isErr && (
                <div style={sx("margin-top:16px;display:flex;flex-direction:column;gap:8px;")}>
                  <span style={sx("font-size:15px;font-weight:700;")}>{errRead}</span>
                  <div role="progressbar" aria-label={errRead} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(errBar)} style={sx("height:10px;border-radius:999px;background:var(--line,#E1E4EE);overflow:hidden;")}>
                    <div style={sx(`height:100%;width:${errBar.toFixed(1)}%;border-radius:999px;background:#F5A524;`)} />
                  </div>
                  <span style={sx(`${MONO}font-size:12.5px;line-height:1.5;color:var(--ink2,#3B4157);`)}>{errReadText}</span>
                </div>
              )}

              {isDone && dv && notSmaller && (
                <div role="status" data-notice="notSmaller" style={sx("margin-top:16px;display:grid;grid-template-columns:36px minmax(0,1fr);gap:4px 14px;align-items:start;padding:16px 18px;border-radius:16px;background:var(--sunk,#EEF0F6);border:1px solid var(--line,#E1E4EE);color:var(--ink,#0F1222);")}>
                  <span aria-hidden="true" style={sx(`grid-row:span 2;width:36px;height:36px;border-radius:50%;background:#F5A524;color:#0F1222;display:grid;place-items:center;${MONO}font-size:18px;font-weight:700;line-height:1;`)}>!</span>
                  <p style={sx("margin:6px 0 0;font-size:16.5px;line-height:1.4;font-weight:800;letter-spacing:-0.01em;color:var(--ink,#0F1222);text-wrap:pretty;")}>{NOT_SMALLER.message}</p>
                  <p style={sx("margin:0;font-size:15px;line-height:1.55;color:var(--ink2,#3B4157);text-wrap:pretty;")}>{NOT_SMALLER.detail}</p>
                </div>
              )}

              {isDone && dv && (
                <div style={sx(`margin-top:16px;display:grid;grid-template-columns:${L.doneCols};gap:16px 20px;align-items:stretch;`)}>
                  {wh ? (
                    <div style={sx("min-width:0;display:flex;flex-direction:column;gap:8px;")}>
                      <div style={sx("height:38px;display:flex;align-items:center;justify-content:space-between;gap:10px;")}>
                        <span style={sx("font-size:16px;font-weight:800;letter-spacing:-0.01em;")}>{u.preview}</span>
                        <button onClick={copyText} className="fch-pri" style={sx("display:flex;align-items:center;justify-content:center;gap:8px;height:38px;padding:0 14px;border:0;border-radius:10px;background:var(--pri,#3A40C4);color:#FFFFFF;font-size:14.5px;font-weight:800;cursor:pointer;")}>
                          <span style={mask(copied ? "/art/i-check-ink.svg" : "/art/i-copy-ink.svg", "display:block;width:16px;height:16px;background:#FFFFFF;")} />
                          {copied ? u.copied : wh.copyLabel}
                        </button>
                      </div>
                      <div style={sx(`flex:1;position:relative;min-height:${L.doneH};`)}>
                        {wh.kind === "subtitles" ? (
                          <div style={sx("position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;padding:2px 16px;border-radius:14px;background:var(--sunk,#EEF0F6);display:flex;flex-direction:column;")}>
                            {cues.map((q, i) => (
                              <div key={i} style={sx(`display:grid;grid-template-columns:${L.cueCol};gap:4px 14px;padding:10px 0;border-top:${i ? "1px solid var(--line,#E1E4EE)" : "0"};`)}>
                                <div style={sx(`display:flex;flex-direction:${L.cueDir};gap:1px 10px;${MONO}`)}>
                                  <span style={sx("font-size:11px;font-weight:700;color:var(--ink3,#5F6579);padding-top:3px;")}>{`#${pad2(i + 1)}`}</span>
                                  <span style={sx("font-size:12px;color:var(--priText,#3A40C4);padding-top:2px;white-space:nowrap;")}>{cueRange(q)}</span>
                                </div>
                                <span style={sx("font-size:15px;line-height:1.5;text-wrap:pretty;white-space:pre-line;")}>{q.text}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div style={sx("position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;padding:14px 16px;border-radius:14px;background:var(--sunk,#EEF0F6);display:flex;flex-direction:column;gap:10px;")}>
                            {segs.map((s, i) => (
                              <div key={i} style={sx(`display:grid;grid-template-columns:${lineCols};gap:2px 12px;`)}>
                                {timestamps && <span style={sx(`${MONO}font-size:12px;color:var(--priText,#3A40C4);padding-top:3px;white-space:nowrap;`)}>{lineTs(s)}</span>}
                                <span style={sx("font-size:15px;line-height:1.5;")}>{s.text}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : tool.cmp ? (
                  <div style={sx("min-width:0;display:flex;flex-direction:column;gap:8px;")}>
                    <div style={sx("height:38px;display:flex;align-items:center;justify-content:space-between;gap:10px;")}>
                      <span style={sx("font-size:16px;font-weight:800;letter-spacing:-0.01em;")}>{u.beforeAfter}</span>
                      <span style={sx(`${MONO}font-size:13px;font-weight:700;padding:4px 10px;border-radius:8px;background:var(--priTint,#E8E9F9);color:var(--priText,#3A40C4);white-space:nowrap;`)}>{tool.cmp(dv).delta}</span>
                    </div>
                    <div style={sx("flex:1;padding:2px 16px;border-radius:14px;background:var(--sunk,#EEF0F6);display:flex;flex-direction:column;justify-content:center;")}>
                      {(() => {
                        const rows = (tool.cmp as NonNullable<typeof tool.cmp>)(dv).rows;
                        const top = Math.max(rows[0].value, rows[1].value) || 1;
                        return rows.map((row, i) => (
                          <div key={row.label} style={sx(`display:flex;flex-direction:column;gap:8px;padding:12px 0;border-top:${i ? "1px solid var(--line,#E1E4EE)" : "0"};`)}>
                            <div style={sx("display:flex;align-items:flex-end;justify-content:space-between;gap:12px;")}>
                              <div style={sx("min-width:0;display:flex;flex-direction:column;gap:2px;")}>
                                <span style={sx(`${MONO}font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--ink3,#5F6579);`)}>{row.label}</span>
                                <span style={sx("font-size:15px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;")}>{row.name}</span>
                                <span style={sx(`${MONO}font-size:12px;line-height:1.4;color:var(--ink3,#5F6579);`)}>{row.detail}</span>
                              </div>
                              <span style={sx("flex:none;font-size:20px;font-weight:800;letter-spacing:-0.02em;line-height:1.2;font-variant-numeric:tabular-nums;")}>{row.size}</span>
                            </div>
                            <div style={sx("height:8px;border-radius:999px;background:var(--line,#E1E4EE);overflow:hidden;")}>
                              <div style={sx(`height:100%;width:${Math.max(3, (row.value / top) * 100).toFixed(1)}%;border-radius:999px;background:${i ? "#3A40C4" : "var(--ink3,#5F6579)"};`)} />
                            </div>
                          </div>
                        ));
                      })()}
                    </div>
                  </div>
                  ) : null}
                  <div style={sx("min-width:0;display:flex;flex-direction:column;gap:8px;")}>
                    <div style={sx("height:38px;display:flex;align-items:center;gap:8px;")}>
                      <span style={mask("/art/i-download-ink.svg", "display:block;width:17px;height:17px;flex:none;background:var(--ink,#0F1222);")} />
                      <span style={sx("font-size:16px;font-weight:800;letter-spacing:-0.01em;")}>{u.download}</span>
                      <span style={sx("font-size:14px;color:var(--ink3,#5F6579);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;")}>{wh ? u.pickFormat : u.readyToSave}</span>
                    </div>
                    <div style={sx(`display:grid;grid-template-columns:${dlCols};gap:8px;`)}>
                      {(wh ? wh.formats : tool.downloads(dv)).map((fm) => {
                        const on = dl === fm.l;
                        return (
                          <button
                            key={fm.l}
                            onClick={() => {
                              if (wh) saveFmt((fm as WhisperUi["formats"][number]).key);
                              else if (r.result?.blob) saveBlob(dv.job.outName, r.result.blob);
                              flash(fm.l);
                            }}
                            title={fm.title}
                            className="fch-drop"
                            style={sx(`display:flex;flex-direction:column;align-items:stretch;gap:3px;min-height:72px;padding:10px 12px;border:1px solid ${on ? "#3A40C4" : "var(--line2,#C9CEDB)"};border-radius:12px;background:${on ? "var(--priTint,#E8E9F9)" : "var(--surface,#FFFFFF)"};cursor:pointer;text-align:left;color:var(--ink,#0F1222);transition:border-color .15s,background .15s;`)}
                          >
                            <span style={sx("display:flex;align-items:center;justify-content:space-between;gap:8px;")}>
                              <span style={sx(`${MONO}font-size:14.5px;font-weight:700;`)}>{fm.l}</span>
                              <span style={mask(on ? "/art/i-check-ink.svg" : "/art/i-download-ink.svg", `display:block;width:16px;height:16px;flex:none;background:${on ? "#3A40C4" : "var(--ink,#0F1222)"};`)} />
                            </span>
                            <span style={sx("font-size:13px;line-height:1.35;color:var(--ink2,#3B4157);text-wrap:pretty;")}>{on ? u.downloaded : fm.desc}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {isErr && ev && ei && (
                <div style={sx("margin-top:16px;display:flex;flex-direction:column;gap:12px;")}>
                  <p style={sx("margin:0;font-size:15.5px;line-height:1.55;color:var(--ink2,#3B4157);max-width:760px;text-wrap:pretty;")}>{ei.desc(ev)}</p>
                  <div style={sx(`padding:12px 18px 14px;border-radius:16px;background:var(--sunk,#EEF0F6);display:grid;grid-template-columns:${L.errCols};gap:12px 28px;`)}>
                    <div style={sx("min-width:0;display:flex;flex-direction:column;gap:6px;")}>
                      <span style={sx("font-size:13px;font-weight:700;color:var(--ink2,#3B4157);")}>{u.errCode}</span>
                      <code style={sx(`align-self:flex-start;${MONO}font-size:13px;font-weight:500;color:var(--ink,#0F1222);box-shadow:inset 0 -0.5em 0 var(--mark,rgba(245,165,36,.42));overflow-wrap:anywhere;`)}>{errCode}</code>
                    </div>
                    <div style={sx("min-width:0;display:flex;flex-direction:column;gap:8px;")}>
                      <span style={sx("font-size:15px;font-weight:800;letter-spacing:-0.01em;")}>{u.tryThis}</span>
                      <ul style={sx("margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:5px;")}>
                        {ei.tips.map((tp) => (
                          <li key={tp} style={sx("display:grid;grid-template-columns:16px minmax(0,1fr);font-size:14.5px;line-height:1.5;color:var(--ink2,#3B4157);")}>
                            <span style={sx("width:6px;height:6px;border-radius:50%;background:var(--priText,#3A40C4);margin-top:9px;")} />
                            <span style={sx("text-wrap:pretty;")}>{tp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div style={sx("display:flex;flex-wrap:wrap;gap:10px 12px;align-items:center;")}>
                    <a href={nav.route} onClick={go(retry)} className="fch-pri" style={sx(`display:flex;align-items:center;justify-content:center;gap:9px;height:46px;padding:0 20px;border-radius:12px;background:var(--pri,#3A40C4);color:#FFFFFF;font-size:16px;font-weight:800;text-decoration:none;flex:${L.btnFlex};`)}>
                      {ei.retry ?? u.retryOther}<span style={mask("/art/i-arrow-ink.svg", "display:block;width:17px;height:17px;background:#FFFFFF;")} />
                    </a>
                    <a href={bugHref} className="fch-out" style={sx(`display:flex;align-items:center;justify-content:center;height:46px;padding:0 16px;border:1px solid var(--line2,#C9CEDB);border-radius:12px;background:var(--surface,#FFFFFF);color:var(--ink,#0F1222);font-size:15px;font-weight:700;text-decoration:none;flex:${L.btnFlex};`)}>{u.report}</a>
                    <span style={sx("flex:1 1 260px;min-width:0;font-size:13.5px;line-height:1.5;color:var(--ink3,#5F6579);text-wrap:pretty;")}>
                      {u.reportNote1}<a href="mailto:bugs@freecrow.com" style={sx("font-weight:700;")}>bugs@freecrow.com</a>{u.reportNote2}
                    </span>
                  </div>
                </div>
              )}

              {showLog && (
                <div style={sx("margin-top:14px;border-radius:14px;background:var(--sunk,#EEF0F6);border:1px solid var(--line,#E1E4EE);overflow:hidden;font-family:'JetBrains Mono',monospace;")}>
                  <div style={sx(`display:flex;align-items:center;gap:6px;padding:4px 5px 4px 4px;border-bottom:${logOpen ? "1px solid var(--line,#E1E4EE)" : "0"};`)}>
                    <button onClick={() => { stick.current = true; setLogOpen(!logOpen); }} aria-expanded={logOpen} className="fch-hov" style={sx("flex:1;min-width:0;display:flex;align-items:center;gap:10px;height:32px;padding:0 10px;border:0;border-radius:8px;background:transparent;color:var(--ink,#0F1222);cursor:pointer;text-align:left;font-family:'JetBrains Mono',monospace;")}>
                      <span style={mask("/art/i-chev-ink.svg", `display:block;width:12px;height:12px;flex:none;background:var(--ink,#0F1222);transform:${logOpen ? "rotate(180deg)" : "none"};transition:transform .2s;`)} />
                      <span style={sx("font-size:12.5px;font-weight:700;color:var(--ink,#0F1222);white-space:nowrap;")}>{u.activityLog}</span>
                      <span style={{ width: 8, height: 8, flex: "none", borderRadius: "50%", background: "#3A40C4", display: "block", animation: "fcPulse 1.1s ease-in-out infinite" }} />
                      <span style={sx("flex:1;min-width:0;font-size:12px;color:var(--ink3,#5F6579);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;")}>{mob ? "" : logOpen ? `freecrow@navegador: ~/${tool.dir}` : lastE ? `${preOf(lastE)}${lastE.text}` : ""}</span>
                      <span style={sx("font-size:12px;color:var(--ink3,#5F6579);white-space:nowrap;")}>{mob ? "" : u.lines(entries.length)}</span>
                      <span style={sx("font-size:12px;font-weight:700;color:var(--ink2,#3B4157);white-space:nowrap;")}>{logOpen ? "Ocultar" : "Mostrar"}</span>
                    </button>
                    <button
                      onClick={() => {
                        navigator.clipboard?.writeText(logText()).catch(() => undefined);
                        setLogCopied(true);
                        clearTimeout(timers.current.log);
                        timers.current.log = setTimeout(() => setLogCopied(false), 1800);
                      }}
                      className="fch-out"
                      style={sx("flex:none;height:28px;padding:0 11px;border-radius:7px;border:1px solid var(--line2,#C9CEDB);background:var(--surface,#FFFFFF);color:var(--ink,#0F1222);font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:700;cursor:pointer;")}
                    >
                      {logCopied ? u.copied : u.copy}
                    </button>
                  </div>
                  {logOpen && (
                    <div
                      ref={logRef}
                      onScroll={(e) => { const el = e.currentTarget; stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 30; }}
                      role="log"
                      aria-live="polite"
                      aria-label={u.techLog}
                      style={sx(`height:${L.logH};overflow-y:auto;padding:8px 12px;font-size:12px;line-height:17px;display:flex;flex-direction:column;`)}
                    >
                      {entries.map((e, i) => {
                        const k = LOG_KIND[e.k];
                        return (
                          <div key={i} style={sx(`display:grid;grid-template-columns:${L.logTs} minmax(0,1fr);gap:0 12px;flex:none;`)}>
                            <span style={sx("color:var(--ink3,#5F6579);white-space:nowrap;")}>{tsFmt(e.at)}</span>
                            <span style={sx(`white-space:pre-wrap;overflow-wrap:anywhere;color:${k[3]};`)}>
                              <span style={sx(`color:${k[1]};background:${k[2]};padding:${k[2] === "transparent" ? "0" : "0 4px"};border-radius:3px;font-weight:700;`)}>{k[0]}</span>
                              {(k[0] ? " " : "") + e.text}
                            </span>
                          </div>
                        );
                      })}
                      <div style={sx(`display:grid;grid-template-columns:${L.logTs} minmax(0,1fr);gap:0 12px;flex:none;`)}>
                        <span />
                        <span>
                          <span style={sx("color:var(--priText,#3A40C4);font-weight:700;")}>$ </span>
                          <span style={sx("display:inline-block;width:7px;height:14px;vertical-align:-2px;background:var(--ink,#0F1222);animation:fcBlink 1s steps(1) infinite;")} />
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div style={sx("margin-top:14px;padding-top:12px;border-top:1px solid var(--line,#E1E4EE);display:flex;align-items:flex-start;gap:10px;")}>
                <span style={mask("/art/i-lock-ink.svg", "display:block;width:16px;height:16px;flex:none;margin-top:3px;background:var(--ink,#0F1222);")} />
                {isProc ? (
                  <span style={sx("min-width:0;font-size:14px;line-height:1.5;color:var(--ink2,#3B4157);text-wrap:pretty;")}><strong style={sx("font-weight:700;color:var(--ink,#0F1222);")}>{u.noLeave}</strong> {noteSub}</span>
                ) : (
                  <div style={sx("display:flex;flex-direction:column;gap:2px;min-width:0;")}>
                    <span style={sx("font-size:15px;font-weight:700;line-height:1.45;color:var(--ink,#0F1222);text-wrap:pretty;")}>{u.keepOpen}</span>
                    <span style={sx("font-size:13.5px;line-height:1.5;color:var(--ink3,#5F6579);text-wrap:pretty;")}>{noteSub}</span>
                  </div>
                )}
              </div>
              </div>
            </div>
          </section>

          <ul style={sx(`list-style:none;margin:${L.factsTop} 0 0;padding:0;display:grid;grid-template-columns:${L.factCols};justify-content:center;gap:${L.factGap};`)}>
            {tool.facts.map((fc) => (
              <li key={fc} style={sx(`display:flex;align-items:center;gap:10px;font-size:${L.factFont};line-height:1.3;font-weight:700;letter-spacing:-0.01em;color:var(--ink,#0F1222);white-space:${L.factWs};`)}>
                <span style={sx("width:7px;height:7px;border-radius:50%;background:var(--priText,#3A40C4);flex:none;")} />
                {fc}
              </li>
            ))}
          </ul>

          <div style={sx("margin-top:56px;display:flex;flex-direction:column;align-items:center;gap:8px;")}>
            <Ad w={L.ad1W} h={L.ad1H} label={L.ad1Label} locale={locale} />
          </div>

          <section style={sx(`margin-top:${L.secGap};`)}>
            <div style={sx("max-width:640px;")}>
              <h2 style={sx(`margin:0;font-size:${L.h2};line-height:1;letter-spacing:-0.04em;font-weight:800;text-wrap:balance;`)}>{u.related}</h2>
              <p style={sx(`margin:16px 0 0;font-size:${L.body};line-height:1.55;color:var(--ink2,#3B4157);text-wrap:pretty;`)}>{u.relatedNote}</p>
            </div>
            <div data-noscroll="" style={sx(`margin:${L.hubMargin};padding:${L.hubPad};display:grid;grid-template-columns:${L.hubCols};grid-auto-flow:${L.hubFlow};grid-auto-columns:${L.hubAutoCol};gap:16px;overflow-x:${L.hubOverflow};overflow-y:${L.hubOverflowY};scroll-snap-type:x mandatory;scroll-padding-left:20px;`)}>
              {nav.rel.map((rid) => (
                <a key={rid} href={toolNav(rid, locale).route} className="fch-card" style={sx("scroll-snap-align:start;background:var(--surface,#FFFFFF);border:1px solid var(--line,#E1E4EE);border-radius:22px;padding:8px;display:flex;flex-direction:column;color:var(--ink,#0F1222);text-decoration:none;transition:transform .2s,box-shadow .2s;")}>
                  <div style={sx("position:relative;aspect-ratio:320 / 200;border-radius:15px;background:var(--stage,#EEF0F6);overflow:hidden;")}>
                    <img src={scene(rid)} alt="" style={sx("width:100%;height:100%;display:block;")} />
                  </div>
                  <div style={sx("padding:16px 12px 12px;display:flex;flex-direction:column;gap:6px;")}>
                    <div style={sx("display:flex;align-items:baseline;justify-content:space-between;gap:10px;")}>
                      <span style={sx("font-size:20px;font-weight:800;letter-spacing:-0.025em;")}>{toolNav(rid, locale).name}</span>
                      <span style={sx("font-size:13px;font-weight:700;white-space:nowrap;")}>{u.open}</span>
                    </div>
                    <p style={sx("margin:0;font-size:15px;line-height:1.5;color:var(--ink2,#3B4157);text-wrap:pretty;")}>{toolNav(rid, locale).desc}</p>
                  </div>
                </a>
              ))}
            </div>
            <div style={sx(`margin-top:${L.seeAllTop};display:flex;flex-wrap:wrap;justify-content:center;gap:0 28px;`)}>
              {([[u.seeAll, SITE.all], [u.faq, SITE.faq], [u.why, SITE.why]] as const).map(([label, href]) => (
                <a key={href} href={href} className="fch-link" style={sx(linkCss)}>{label}<span style={arrow} /></a>
              ))}
            </div>
          </section>

          <section style={sx(`margin-top:${L.secGap};`)}>
            <h2 style={sx(`margin:0;font-size:${L.h2};line-height:1;letter-spacing:-0.04em;font-weight:800;text-wrap:balance;max-width:720px;`)}>{u.how}</h2>
            <div style={sx(`margin-top:40px;display:grid;grid-template-columns:${L.howCols};gap:${L.howGap};`)}>
              {tool.how.map(([ht, hd], i) => (
                <div key={ht} style={sx(`display:flex;flex-direction:${L.howDir};gap:${L.howInner};align-items:${L.howAlign};`)}>
                  <div style={sx(`position:relative;flex:none;width:${L.howStageW};aspect-ratio:${L.howAR};border-radius:20px;background:var(--stage,#EEF0F6);overflow:hidden;`)}>
                    <span style={sx("position:absolute;left:0;right:0;bottom:0;height:19%;background:var(--floor,#E1E4EE);")} />
                    <img src={HOW_IMG[i]} alt="" style={sx(`position:absolute;left:50%;transform:translateX(-50%);display:block;width:${(mob ? ["74%", "78%", "62%"] : ["78%", "82%", "64%"])[i]};bottom:${(mob ? ["11.6%", "10.6%", "16%"] : ["8.6%", "7.2%", "14.9%"])[i]};`)} />
                    <span style={sx(`position:absolute;top:${L.howNumPos};left:${L.howNumPos};${MONO}font-size:${L.howNum};font-weight:700;color:#3A40C4;`)}>{`0${i + 1}`}</span>
                  </div>
                  <div style={sx("display:flex;flex-direction:column;gap:8px;min-width:0;")}>
                    <h3 style={sx(`margin:0;font-size:${L.h3};line-height:1.15;font-weight:800;letter-spacing:-0.025em;`)}>{ht}</h3>
                    <p style={sx(`margin:0;font-size:${L.stepBody};line-height:1.55;color:var(--ink2,#3B4157);text-wrap:pretty;`)}>{hd}</p>
                  </div>
                </div>
              ))}
            </div>
            <div style={sx(`margin-top:${L.seeAllTop};display:flex;justify-content:center;`)}>
              <a href={SITE.principles} className="fch-link" style={sx(linkCss)}>{u.philosophy}<span style={arrow} /></a>
            </div>
          </section>

          <div style={sx(`margin-top:${L.ad2Top};display:flex;flex-direction:column;align-items:center;gap:8px;`)}>
            <Ad w={L.ad2W} h={L.ad2H} label={L.ad2Label} locale={locale} />
          </div>

          <section style={sx(`margin-top:${L.secGap};position:relative;display:grid;grid-template-columns:${L.faqCols};gap:${L.faqGap};align-items:start;`)}>
            <div style={sx("position:relative;z-index:1;")}>
              <h2 style={sx(`margin:0;font-size:${L.h2};line-height:1;letter-spacing:-0.04em;font-weight:800;text-wrap:balance;max-width:${L.faqTitleMax};`)}>{u.faq}</h2>
              <p style={sx("margin:16px 0 0;font-size:16px;line-height:1.55;color:var(--ink2,#3B4157);")}>{u.otherQ}<a href="mailto:help@freecrow.com" style={sx("font-weight:700;")}>help@freecrow.com</a></p>
            </div>
            {mob && (
              <img src="/art/crow-peek.svg" alt="" style={sx("position:absolute;top:-34px;right:-62px;width:170px;height:170px;display:block;pointer-events:none;filter:var(--crow,none);")} />
            )}
            <div style={sx("position:relative;")}>
              {desk && (
                <img src="/art/crow-peek-side.svg" alt="" style={sx("position:absolute;z-index:0;left:-128px;bottom:84px;width:250px;height:250px;display:block;pointer-events:none;filter:var(--crow,none);")} />
              )}
              <div style={sx(`position:relative;z-index:1;background:var(--surface,#FFFFFF);border:1px solid var(--line,#E1E4EE);border-radius:22px;padding:${L.faqPad};`)}>
                {tool.faqs.map(([q, a], i) => {
                  const open = faq === i;
                  return (
                    <div key={q} style={sx(`border-top:${i ? "1px solid var(--line,#E1E4EE)" : "0"};`)}>
                      <button onClick={() => setFaq(open ? -1 : i)} aria-expanded={open} style={sx(`width:100%;display:flex;align-items:center;gap:16px;padding:${L.faqRow};background:none;border:0;color:var(--ink,#0F1222);text-align:left;cursor:pointer;`)}>
                        <span style={sx(`flex:1;font-size:${L.faqQ};line-height:1.3;font-weight:700;letter-spacing:-0.015em;`)}>{q}</span>
                        <span style={sx(`width:34px;height:34px;border-radius:50%;border:1px solid ${open ? "var(--ink,#0F1222)" : "var(--line2,#C9CEDB)"};background:${open ? "var(--ink,#0F1222)" : "transparent"};display:grid;place-items:center;flex:none;transition:background .2s;`)}>
                          <span style={mask("/art/i-chev-ink.svg", `display:block;width:16px;height:16px;background:${open ? "var(--inv,#F7F8FC)" : "var(--ink,#0F1222)"};transform:${open ? "rotate(180deg)" : "none"};transition:transform .25s;`)} />
                        </span>
                      </button>
                      {open && <p style={sx("margin:-4px 50px 22px 0;font-size:16px;line-height:1.6;color:var(--ink2,#3B4157);text-wrap:pretty;animation:fcIn .25s ease-out both;")}>{a}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </main>
    </PageFrame>
  );
}
