"use client";

import { useEffect, useRef, useState } from "react";
import { sx } from "@/lib/sx";
import type { Locale } from "@/lib/i18n";
import { routeFor, routeForTool } from "@/lib/locale";
import { TOOL_IDS, TOOL_NAV, toolNav, type ToolId } from "@/lib/tools";
import { glyph } from "./shellStyle";
import { Ad, MONO, PageFrame, mask, useChrome } from "./SiteChrome";

type Cat = "speech" | "audio" | "video";
const CATS_ES: Record<Cat, { n: string; d: string }> = {
  speech: { n: "Voz y texto", d: "Convierte la voz en texto: transcripciones y subtítulos." },
  audio: { n: "Audio", d: "Convierte y corta archivos de audio." },
  video: { n: "Vídeo", d: "Comprime vídeos y extrae su audio." },
};
const CATS_EN: Record<Cat, { n: string; d: string }> = {
  speech: { n: "Speech and text", d: "Turn speech into text with transcripts and subtitles." },
  audio: { n: "Audio", d: "Convert and trim audio files." },
  video: { n: "Video", d: "Compress videos and extract their audio." },
};
const CATS = { es: CATS_ES, en: CATS_EN };
const COPY = {
  es: { title: "Todas las herramientas", summary: "{tools} herramientas en {cats} categorías. Todas gratis, sin registro y funcionando en tu navegador.", placeholder: "Busca por nombre o por tarea, p. ej. «subtítulos» o «comprimir»", search: "Buscar herramientas", clear: "Borrar búsqueda", categories: "Categorías", all: "Todas", only: "Solo disponibles", sort: "Ordenar", popular: "Más usadas", noMatch: "Ninguna herramienta coincide con «{q}».", noFilters: "Todavía no hay nada disponible con estos filtros.", try: "Prueba con otra palabra o mira todas las categorías.", one: "herramienta", many: "herramientas", result: "resultado", results: "resultados" },
  en: { title: "All tools", summary: "{tools} tools across {cats} categories. All free, no sign-up, and running in your browser.", placeholder: "Search by name or task, e.g. “subtitles” or “compress”", search: "Search tools", clear: "Clear search", categories: "Categories", all: "All", only: "Available now", sort: "Sort", popular: "Most used", noMatch: "No tool matches “{q}”.", noFilters: "Nothing is available with these filters yet.", try: "Try another term or browse every category.", one: "tool", many: "tools", result: "result", results: "results" },
} as const;
const CAT_ORDER: Cat[] = ["speech", "audio", "video"];
const META: Record<ToolId, { cat: Cat; live: boolean; kw: string }> = {
  transcribe: { cat: "speech", live: true, kw: "transcript transcription text speech voice whisper dictation transcripción texto voz dictado" },
  subtitles: { cat: "speech", live: true, kw: "captions srt vtt subtitle subtitulos" },
  "video-to-mp3": { cat: "video", live: true, kw: "extract audio soundtrack mp3 extraer sonido" },
  "audio-converter": { cat: "audio", live: true, kw: "convert format wav mp3 m4a flac ogg convertir formato" },
  "audio-cutter": { cat: "audio", live: true, kw: "trim cut clip ringtone recortar cortar tono" },
  "video-compressor": { cat: "video", live: true, kw: "compress shrink size reduce comprimir reducir tamaño" },
};
const IL = {
  heroTop: "64px", h1: "64px", lead: "19px", searchTop: "32px", searchH: "60px", searchFont: "18px",
  ctrlTop: "28px", ctrlDir: "row", ctrlAlign: "flex-end", ctrlBd: "1px solid var(--line,#E1E4EE)", tabsMb: "-1px", tabsBd: "none", filtPad: "0 0 6px",
  resTop: "40px", groupGap: "56px", h2: "28px", gridCols: "repeat(3,minmax(0,1fr))", adTop: "96px", adW: "728px", adH: "90px", adLabel: "728 × 90",
};
const IT: typeof IL = { ...IL, gridCols: "repeat(2,minmax(0,1fr))" };
const IM: typeof IL = {
  heroTop: "32px", h1: "42px", lead: "17px", searchTop: "24px", searchH: "54px", searchFont: "16px",
  ctrlTop: "20px", ctrlDir: "column", ctrlAlign: "stretch", ctrlBd: "none", tabsMb: "0", tabsBd: "1px solid var(--line,#E1E4EE)", filtPad: "12px 0 0",
  resTop: "28px", groupGap: "44px", h2: "24px", gridCols: "minmax(0,1fr)", adTop: "72px", adW: "320px", adH: "100px", adLabel: "320 × 100",
};
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const count = (n: number, locale: Locale) => `${n} ${n === 1 ? COPY[locale].one : COPY[locale].many}`;

export default function ToolsIndex({ locale = "es" }: { locale?: Locale }) {
  const ch = useChrome();
  const c = COPY[locale];
  const catsCopy = CATS[locale];
  const I = ch.mob ? IM : ch.narrow ? IT : IL;
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Cat | "all">("all");
  const [live, setLive] = useState(false);
  const [sort, setSort] = useState<"pop" | "az">("pop");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const qs = new URLSearchParams(window.location.search);
    const q0 = qs.get("q");
    if (q0) setQ(q0);
    const c0 = qs.get("cat");
    if (c0 === "speech" || c0 === "audio" || c0 === "video") setCat(c0);
    const title = `${c.title} · FreeCrow`;
    if (document.title !== title) document.title = title;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName ?? "";
      if ((e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(tag)) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        searchRef.current?.focus({ preventScroll: true });
      } else if (e.key === "Escape" && tag === "INPUT") setQ("");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [c.title]);

  const ql = norm(q.trim());
  const match = (id: ToolId) => { const nav = toolNav(id, locale); return !ql || norm([nav.name, nav.desc, catsCopy[META[id].cat].n, META[id].kw].join(" ")).includes(ql); };
  const pool = TOOL_IDS.filter((id) => (!live || META[id].live) && match(id));
  const sorter = sort === "az" ? (a: ToolId, b: ToolId) => toolNav(a, locale).name.localeCompare(toolNav(b, locale).name, locale) : (a: ToolId, b: ToolId) => TOOL_NAV[b].pop - TOOL_NAV[a].pop;
  const groups = CAT_ORDER.filter((c) => cat === "all" || c === cat)
    .map((c) => ({ c, tools: pool.filter((id) => META[id].cat === c).sort(sorter) }))
    .filter((g) => g.tools.length > 0);
  const nShown = groups.reduce((a, g) => a + g.tools.length, 0);
  const cats: [Cat | "all", string, number][] = [["all", c.all, pool.length], ...CAT_ORDER.map((cat): [Cat, string, number] => [cat, catsCopy[cat].n, pool.filter((id) => META[id].cat === cat).length])];
  const resultText = `${nShown} ${nShown === 1 ? c.result : c.results} ${locale === "en" ? "for" : "para"} “${q.trim()}”`;

  return (
    <PageFrame ch={ch} locale={locale} active="tools" here={routeFor("tools", locale)} label={c.title}>
      <main style={sx(`min-width:0;padding-top:${I.heroTop};`)}>
        <section>
          <h1 style={sx(`margin:0;font-size:${I.h1};line-height:.98;letter-spacing:-0.045em;font-weight:800;text-wrap:balance;`)}>{c.title}</h1>
          <p style={sx(`margin:20px 0 0;font-size:${I.lead};line-height:1.5;color:var(--ink2,#3B4157);max-width:620px;text-wrap:pretty;`)}>
            {c.summary.replace("{tools}", String(TOOL_IDS.length)).replace("{cats}", String(CAT_ORDER.length))}
          </p>
          <div style={sx(`margin-top:${I.searchTop};position:relative;`)}>
            <span style={mask("/art/i-search-ink.svg", "position:absolute;left:18px;top:50%;transform:translateY(-50%);display:block;width:20px;height:20px;pointer-events:none;background:var(--ink3,#5F6579);")} />
            <input
              ref={searchRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={c.placeholder}
              aria-label={c.search}
              className="fch-search"
              style={sx(`width:100%;height:${I.searchH};padding:0 56px 0 50px;border:1px solid var(--line2,#C9CEDB);border-radius:16px;background:var(--surface,#FFFFFF);font-size:${I.searchFont};font-weight:500;color:var(--ink,#0F1222);outline:none;transition:border-color .15s,box-shadow .15s;`)}
            />
            {q.trim() && (
              <button onClick={() => { setQ(""); searchRef.current?.focus({ preventScroll: true }); }} aria-label={c.clear} className="fch-hov" style={sx("position:absolute;right:10px;top:50%;transform:translateY(-50%);width:40px;height:40px;border:0;border-radius:10px;background:transparent;display:grid;place-items:center;cursor:pointer;font-size:22px;line-height:1;color:var(--ink2,#3B4157);")}>
                ×
              </button>
            )}
            {ch.desk && !q && (
              <span style={sx(`position:absolute;right:16px;top:50%;transform:translateY(-50%);${MONO}font-size:12px;color:var(--ink3,#5F6579);border:1px solid var(--line,#E1E4EE);border-radius:6px;padding:4px 7px;background:var(--sunk,#EEF0F6);line-height:1;pointer-events:none;`)}>/</span>
            )}
          </div>
        </section>

        <div style={sx(`margin-top:${I.ctrlTop};display:flex;flex-direction:${I.ctrlDir};align-items:${I.ctrlAlign};justify-content:space-between;gap:0 24px;border-bottom:${I.ctrlBd};`)}>
          <div data-noscroll="" role="tablist" aria-label={c.categories} style={sx(`min-width:0;display:flex;gap:2px;overflow-x:auto;margin-bottom:${I.tabsMb};border-bottom:${I.tabsBd};`)}>
            {cats.map(([c, name, n]) => {
              const sel = cat === c;
              return (
                <button key={c} role="tab" aria-selected={sel} onClick={() => setCat(c)} className="fch-tab" style={sx(`position:relative;flex:none;display:flex;align-items:center;gap:8px;height:52px;padding:0 12px;border:0;background:transparent;cursor:pointer;font-size:16px;font-weight:${sel ? 800 : 600};letter-spacing:-0.01em;color:${sel ? "var(--ink,#0F1222)" : "var(--ink2,#3B4157)"};white-space:nowrap;`)}>
                  {name}
                  <span style={sx(`${MONO}font-size:12px;font-weight:500;color:var(--ink3,#5F6579);`)}>{n}</span>
                  <span style={sx(`position:absolute;left:10px;right:10px;bottom:0;height:3px;border-radius:3px 3px 0 0;background:${sel ? "#3A40C4" : "transparent"};`)} />
                </button>
              );
            })}
          </div>
          <div style={sx(`flex:none;display:flex;align-items:center;justify-content:space-between;gap:22px;padding:${I.filtPad};`)}>
            <button onClick={() => setLive(!live)} aria-pressed={live} style={sx("display:flex;align-items:center;gap:10px;height:44px;padding:0;border:0;background:none;cursor:pointer;color:var(--ink,#0F1222);font-size:15px;font-weight:600;white-space:nowrap;")}>
              <span style={sx(`position:relative;flex:none;width:40px;height:24px;border-radius:999px;background:${live ? "#3A40C4" : "var(--line2,#C9CEDB)"};transition:background .2s;`)}>
                <span style={sx(`position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#FFFFFF;box-shadow:0 1px 3px rgba(15,18,34,.35);transform:${live ? "translateX(16px)" : "none"};transition:transform .2s;`)} />
              </span>
              {c.only}
            </button>
            <label style={sx("display:flex;align-items:center;gap:10px;font-size:15px;font-weight:600;color:var(--ink2,#3B4157);white-space:nowrap;")}>
              {c.sort}
              <span style={sx("position:relative;display:block;")}>
                <select value={sort} onChange={(e) => setSort(e.target.value === "az" ? "az" : "pop")} style={sx("appearance:none;height:40px;padding:0 34px 0 12px;border:1px solid var(--line2,#C9CEDB);border-radius:10px;background:var(--surface,#FFFFFF);font-size:15px;font-weight:700;color:var(--ink,#0F1222);cursor:pointer;")}>
                  <option value="pop">{c.popular}</option>
                  <option value="az">A–Z</option>
                </select>
                <span style={mask("/art/i-chev-ink.svg", "position:absolute;right:11px;top:12px;width:16px;height:16px;pointer-events:none;background:var(--ink,#0F1222);")} />
              </span>
            </label>
          </div>
        </div>

        {q.trim() && <p style={sx("margin:24px 0 0;font-size:15px;color:var(--ink2,#3B4157);")}>{resultText}</p>}

        {nShown > 0 && (
          <div style={sx(`margin-top:${I.resTop};display:flex;flex-direction:column;gap:${I.groupGap};`)}>
            {groups.map((g) => (
              <section key={g.c} style={sx("display:flex;flex-direction:column;gap:16px;")}>
                <div style={sx("display:flex;flex-direction:column;gap:6px;")}>
                  <div style={sx("display:flex;align-items:baseline;gap:12px;")}>
                    <h2 style={sx(`margin:0;font-size:${I.h2};line-height:1.1;letter-spacing:-0.03em;font-weight:800;`)}>{catsCopy[g.c].n}</h2>
                    <span style={sx(`${MONO}font-size:13px;color:var(--ink3,#5F6579);`)}>{count(g.tools.length, locale)}</span>
                  </div>
                  <p style={sx("margin:0;font-size:16px;line-height:1.5;color:var(--ink2,#3B4157);text-wrap:pretty;")}>{catsCopy[g.c].d}</p>
                </div>
                <div style={sx(`margin:0 -12px;display:grid;grid-template-columns:${I.gridCols};gap:4px;`)}>
                  {g.tools.map((id) => (
                    <a key={id} href={routeForTool(id, locale)} className="fch-hov" style={sx("display:flex;align-items:center;gap:14px;padding:12px;border-radius:16px;color:var(--ink,#0F1222);text-decoration:none;transition:background .15s;")}>
                      <span style={sx("width:56px;height:56px;border-radius:14px;background:var(--tile,#E8E9F9);display:grid;place-items:center;flex:none;")}>
                        <img src={glyph(id)} alt="" style={sx("width:46px;height:46px;display:block;")} />
                      </span>
                      <span style={sx("display:flex;flex-direction:column;gap:3px;min-width:0;")}>
                        <span style={sx("font-size:17px;font-weight:800;letter-spacing:-0.015em;")}>{toolNav(id, locale).name}</span>
                        <span style={sx("font-size:14.5px;line-height:1.45;color:var(--ink2,#3B4157);text-wrap:pretty;")}>{toolNav(id, locale).desc}</span>
                      </span>
                    </a>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {nShown === 0 && (
          <div style={sx("margin-top:48px;display:flex;flex-direction:column;align-items:flex-start;gap:10px;")}>
            <p style={sx("margin:0;font-size:22px;line-height:1.3;font-weight:800;letter-spacing:-0.02em;")}>{ql ? c.noMatch.replace("{q}", q.trim()) : c.noFilters}</p>
            <p style={sx("margin:0;font-size:16px;line-height:1.55;color:var(--ink2,#3B4157);")}>{c.try}</p>
            <button onClick={() => { setQ(""); setCat("all"); setLive(false); }} className="fch-link" style={sx("margin-top:6px;display:flex;align-items:center;gap:10px;height:48px;padding:0 6px;border:0;background:transparent;cursor:pointer;font-size:16px;font-weight:700;color:var(--ink,#0F1222);text-decoration:underline;text-decoration-color:var(--line2,#C9CEDB);text-underline-offset:6px;")}>
              {c.title}
            </button>
          </div>
        )}

        <div style={sx(`margin-top:${I.adTop};display:flex;flex-direction:column;align-items:center;gap:8px;`)}>
          <Ad w={I.adW} h={I.adH} label={I.adLabel} locale={locale} />
        </div>
      </main>
    </PageFrame>
  );
}
