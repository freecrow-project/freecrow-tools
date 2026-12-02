"use client";

import { Fragment, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { sx } from "@/lib/sx";
import type { Locale } from "@/lib/i18n";
import { alternateOf, routeFor, routeForTool, type PageKey } from "@/lib/locale";
import { POP_IDS, TOOL_NAV, barGroups, toolNav, type ToolId } from "@/lib/tools";
import { getViewportZoom } from "./GlobalZoom";
import { LD, LM, LT, THEMES, glyph, type Layout, type Theme } from "./shellStyle";

export const MONO = "font-family:'JetBrains Mono',monospace;";
export const mask = (src: string, css: string) => sx(`${css}-webkit-mask:url(${src}) center/contain no-repeat;mask:url(${src}) center/contain no-repeat;`);

const HIST_KEY = "fc-history";

const COPY = {
  es: { ad: "Publicidad", recent: "Recientes", popular: "Populares", tools: "Herramientas", principles: "Principios", themeLight: "Cambiar a modo claro", themeDark: "Cambiar a modo oscuro", find: "Buscar herramientas", pitch: "Herramientas gratuitas y de código abierto que funcionan en tu navegador.", used: "Las más usadas en FreeCrow", all: "Ver todas las herramientas", copyright: "Funciona por completo en tu navegador", ph: "Buscar herramientas…", none: "Ninguna herramienta coincide.", close: "Cerrar", seeAll: "Ver todas las herramientas", sug: "Sugeridas", mv: "mover", op: "abrir", jp: "1-6 saltar", cl: "esc cerrar" },
  en: { ad: "Advertisement", recent: "Recent", popular: "Popular", tools: "Tools", principles: "Principles", themeLight: "Switch to light mode", themeDark: "Switch to dark mode", find: "Search tools", pitch: "Free, open-source tools that run in your browser.", used: "Most used on FreeCrow", all: "View all tools", copyright: "Runs entirely in your browser", ph: "Search tools…", none: "No tool matches.", close: "Close", seeAll: "View all tools", sug: "Suggested", mv: "move", op: "open", jp: "1-6 jump", cl: "esc close" },
} as const;

const FOOT_GROUPS: Record<Locale, [string, [string, PageKey][]][]> = {
  es: [["Principal", [["Principios", "principles"], ["Código fuente", "source"], ["Quiénes somos", "about"], ["Preguntas frecuentes", "faq"], ["Por qué es gratis", "why-free"]]], ["Legal", [["Contacto", "contact"], ["Privacidad", "privacy"], ["Cookies y anuncios", "cookies"], ["Términos de uso", "terms"], ["Aviso legal", "legal"]]]],
  en: [["Main", [["Principles", "principles"], ["Source code", "source"], ["About", "about"], ["FAQ", "faq"], ["Why it’s free", "why-free"]]], ["Legal", [["Contact", "contact"], ["Privacy", "privacy"], ["Cookies and ads", "cookies"], ["Terms of use", "terms"], ["Legal notice", "legal"]]]],
};

export function useChrome(cur?: ToolId) {
  const [w, setW] = useState(1440);
  const [theme, setTheme] = useState<Theme>("light");
  const [hist, setHist] = useState<ToolId[]>([]);

  useEffect(() => {
    const onResize = () => setW(window.innerWidth);
    onResize();
    window.addEventListener("resize", onResize);
    const qt = new URLSearchParams(window.location.search).get("theme");
    let saved: string | null = null;
    try { saved = window.localStorage.getItem("fc-theme"); } catch {}
    const initial = qt === "light" || qt === "dark" ? qt : saved;
    if (initial === "light" || initial === "dark") setTheme(initial);
    let prev: ToolId[] = [];
    try {
      const v: unknown = JSON.parse(window.localStorage.getItem(HIST_KEY) || "[]");
      if (Array.isArray(v)) prev = v.filter((x): x is ToolId => typeof x === "string" && x in TOOL_NAV);
    } catch {}
    setHist(prev);
    if (cur) {
      try {
        window.localStorage.setItem(HIST_KEY, JSON.stringify([cur, ...prev.filter((x) => x !== cur)].slice(0, 8)));
      } catch {}
    }
    return () => window.removeEventListener("resize", onResize);
  }, [cur]);

  const C = THEMES[theme];
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--sbThumb", C.sbThumb);
    root.style.colorScheme = theme;
    root.style.background = C.bg;
    document.body.style.background = C.bg;
  }, [theme, C]);

  const mob = w < 760;
  const desk = !mob;
  const narrow = desk && w / getViewportZoom(w) < 1240;
  const L: Layout = mob ? LM : narrow ? LT : LD;
  const rootVars = Object.fromEntries(Object.entries(C).map(([k, v]) => [`--${k}`, v]));
  const rootStyle = { ...rootVars, "--pri": "#3A40C4", ...sx("position:relative;min-height:100vh;background:var(--bg,#F7F8FC);color:var(--ink,#0F1222);font-family:'Schibsted Grotesk',system-ui,sans-serif;overflow-x:clip;-webkit-font-smoothing:antialiased;transition:background .25s,color .25s;") } as CSSProperties;
  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try { window.localStorage.setItem("fc-theme", next); } catch {}
  };
  return { w, mob, desk, narrow, L, theme, C, hist, rootStyle, toggleTheme };
}

export type Chrome = ReturnType<typeof useChrome>;

export function Ad({ w, h, label, locale = "es" }: { w: string; h: string; label: string; locale?: Locale }) {
  return (
    <>
      <span style={sx(`${MONO}font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--ink3,#5F6579);`)}>{COPY[locale].ad}</span>
      <div style={sx(`width:${w};max-width:100%;height:${h};border-radius:8px;border:1px dashed var(--line2,#C9CEDB);background:repeating-linear-gradient(135deg,var(--adA,#EAECF3) 0 8px,var(--adB,#F7F8FC) 8px 16px);display:grid;place-items:center;${MONO}font-size:12px;color:var(--ink3,#5F6579);`)}>{label}</div>
    </>
  );
}

export function Rail({ locale }: { locale: Locale }) {
  return (
    <aside style={sx("position:sticky;top:156px;padding-top:56px;display:flex;flex-direction:column;align-items:center;gap:8px;")}>
      <Ad w="160px" h="600px" label="160 × 600" locale={locale} />
    </aside>
  );
}

function Sleeper({ L }: { L: Layout }) {
  const W = L.sleepW;
  const z = (i: number, size: number, left: string, top: string) => (
    <span key={i} style={{ position: "absolute", left, top, fontFamily: "'JetBrains Mono',monospace", fontWeight: 700, fontSize: size, color: "var(--priText,#3A40C4)", animation: `fcZ 3.6s ease-out ${i * 1.2}s infinite both` }}>z</span>
  );
  return (
    <div aria-hidden style={{ position: "absolute", left: "50%", top: -Math.round(W * 0.868), width: W, height: W, transform: "translateX(-50%)", zIndex: 2, pointerEvents: "none" }}>
      <img src="/art/crow-sleep.svg" alt="" style={{ width: "100%", height: "100%", display: "block", filter: "var(--crow,none)" }} />
      {z(0, 15, "18%", "6%")}
      {z(1, 19, "12%", "0%")}
      {z(2, 23, "6%", "-6%")}
    </div>
  );
}

export function SiteHeader({ ch, locale, cur, active }: { ch: Chrome; locale: Locale; cur?: ToolId; active?: "tools" | "prin" }) {
  const { L, mob, desk, narrow, theme, hist, toggleTheme } = ch;
  const c = COPY[locale];
  const [find, setFind] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
      if ((e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        setFind(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const [logoTo, setLogoTo] = useState<ToolId | null>(null);
  useEffect(() => {
    try {
      if (cur && !sessionStorage.getItem("fc-entry")) sessionStorage.setItem("fc-entry", cur);
      const e = sessionStorage.getItem("fc-entry") as ToolId | null;
      if (e && TOOL_NAV[e]) setLogoTo(e);
    } catch {}
  }, [cur]);
  const logoHref = logoTo ? routeForTool(logoTo, locale) : routeFor("home", locale);
  const chromePad = narrow ? "24px" : "clamp(24px,3vw,64px)";
  const themeIcon = theme === "dark" ? "/art/i-sun-ink.svg" : "/art/i-moon-ink.svg";
  const goLocale = (target: Locale) => {
    if (target !== locale) window.location.href = `${alternateOf(window.location.pathname)}${theme === "dark" ? "?theme=dark" : ""}`;
  };
  const groups = cur ? barGroups(hist, cur) : barGroups(hist, POP_IDS[0]);
  const tabs: ({ kind: "label"; label: string; sep: boolean } | { kind: "tool"; id: ToolId })[] = [
    ...(groups.recent.length ? [{ kind: "label" as const, label: c.recent, sep: false }, ...groups.recent.map((x) => ({ kind: "tool" as const, id: x }))] : []),
    { kind: "label" as const, label: c.popular, sep: groups.recent.length > 0 },
    ...groups.popular.map((x) => ({ kind: "tool" as const, id: x })),
  ];
  const navCss = (on: boolean) => sx(`display:flex;align-items:center;height:40px;padding:0 14px;border-radius:10px;font-size:15px;font-weight:${on ? 800 : 600};color:${on ? "var(--ink,#0F1222)" : "var(--ink2,#3B4157)"};background:${on ? "var(--hover,#E9EBF3)" : "transparent"};text-decoration:none;`);
  return (
    <>
    <header style={sx("position:sticky;top:0;z-index:30;background:var(--headerBg,rgba(247,248,252,.9));backdrop-filter:blur(12px);border-bottom:1px solid var(--line,#E1E4EE);")}>
      {desk && (
        <div style={sx(`width:100%;padding:0 ${chromePad};height:64px;display:flex;align-items:center;gap:16px;`)}>
          <a href={logoHref} style={sx("display:flex;align-items:center;gap:8px;text-decoration:none;color:var(--ink,#0F1222);")}>
            <img src="/art/crow-bolita-favicon.svg" alt="" style={sx("width:40px;height:40px;display:block;filter:var(--crow,none);")} />
            <span style={sx("font-size:23px;font-weight:800;letter-spacing:-0.035em;")}>FreeCrow</span>
          </a>
          <nav style={sx("margin-left:auto;display:flex;align-items:center;gap:2px;")}>
            <a href={routeFor("tools", locale)} aria-current={active === "tools" ? "page" : undefined} className="fch-nav" style={navCss(active === "tools")}>{c.tools}</a>
            <a href={routeFor("principles", locale)} aria-current={active === "prin" ? "page" : undefined} className="fch-nav" style={navCss(active === "prin")}>{c.principles}</a>
          </nav>
          <button onClick={toggleTheme} aria-label={theme === "dark" ? c.themeLight : c.themeDark} className="fch-bd" style={sx("width:42px;height:42px;border-radius:12px;border:1px solid var(--line,#E1E4EE);background:var(--surface,#FFFFFF);display:grid;place-items:center;cursor:pointer;")}>
            <span style={mask(themeIcon, "display:block;width:19px;height:19px;background:var(--ink,#0F1222);")} />
          </button>
          <div style={sx("display:flex;gap:2px;padding:3px;border:1px solid var(--line,#E1E4EE);border-radius:12px;background:var(--surface,#FFFFFF);")}>
            <button onClick={() => goLocale("en")} aria-pressed={locale === "en"} style={sx(`height:34px;min-width:42px;border:0;border-radius:9px;background:${locale === "en" ? "var(--ink,#0F1222)" : "transparent"};color:${locale === "en" ? "var(--inv,#F7F8FC)" : "var(--ink2,#3B4157)"};font-size:13px;font-weight:800;letter-spacing:.02em;cursor:${locale === "en" ? "default" : "pointer"};`)}>EN</button>
            <button onClick={() => goLocale("es")} aria-pressed={locale === "es"} style={sx(`height:34px;min-width:42px;border:0;border-radius:9px;background:${locale === "es" ? "var(--ink,#0F1222)" : "transparent"};color:${locale === "es" ? "var(--inv,#F7F8FC)" : "var(--ink2,#3B4157)"};font-size:13px;font-weight:800;letter-spacing:.02em;cursor:${locale === "es" ? "default" : "pointer"};`)}>ES</button>
          </div>
        </div>
      )}
      {mob && (
        <div style={sx("height:60px;padding:0 12px;display:flex;align-items:center;gap:8px;")}>
          <a href={logoHref} style={sx("display:flex;align-items:center;gap:6px;text-decoration:none;color:var(--ink,#0F1222);")}>
            <img src="/art/crow-bolita-favicon.svg" alt="" style={sx("width:36px;height:36px;display:block;filter:var(--crow,none);")} />
            <span style={sx("font-size:20px;font-weight:800;letter-spacing:-0.035em;")}>FreeCrow</span>
          </a>
          <button onClick={toggleTheme} aria-label={theme === "dark" ? c.themeLight : c.themeDark} style={sx("margin-left:auto;width:44px;height:44px;border-radius:12px;border:1px solid var(--line,#E1E4EE);background:var(--surface,#FFFFFF);display:grid;place-items:center;cursor:pointer;")}>
            <span style={mask(themeIcon, "display:block;width:19px;height:19px;background:var(--ink,#0F1222);")} />
          </button>
          <button onClick={() => goLocale(locale === "en" ? "es" : "en")} style={sx("width:44px;height:44px;border:1px solid var(--line,#E1E4EE);background:var(--surface,#FFFFFF);border-radius:12px;font-size:13px;font-weight:800;color:var(--ink,#0F1222);cursor:pointer;")}>{locale === "en" ? "ES" : "EN"}</button>
          {active !== "tools" && (
            <button onClick={() => setFind(true)} aria-label={c.find} style={sx("width:44px;height:44px;border:0;cursor:pointer;background:var(--ink,#0F1222);border-radius:12px;display:grid;place-items:center;")}>
              <span style={mask("/art/i-search-ink.svg", "display:block;width:20px;height:20px;background:var(--inv,#F7F8FC);")} />
            </button>
          )}
        </div>
      )}
      <div style={sx("border-top:1px solid var(--line,#E1E4EE);")}>
        <div style={sx(`width:100%;padding:0 ${mob ? L.barPad : chromePad};height:${L.barH};display:flex;align-items:stretch;gap:12px;`)}>
          <div data-noscroll="" style={sx(`flex:1;min-width:0;display:flex;align-items:stretch;gap:2px;overflow-x:auto;-webkit-mask-image:${L.barFade};mask-image:${L.barFade};`)}>
            {tabs.map((tb, i) =>
              tb.kind === "label" ? (
                <span key={`l${i}`} style={sx(`flex:none;display:flex;align-items:center;gap:14px;padding:0 10px 0 ${tb.sep ? "10px" : "2px"};font-size:13px;font-weight:600;color:var(--ink3,#5F6579);white-space:nowrap;`)}>
                  {tb.sep && <span style={sx("width:1px;height:22px;background:var(--line2,#C9CEDB);")} />}
                  {tb.label}
                </span>
              ) : (
                <a
                  key={`t${i}`}
                  href={routeForTool(tb.id, locale)}
                  aria-current={tb.id === cur ? "page" : "false"}
                  className="fch-tab"
                  style={sx(`position:relative;flex:none;display:flex;align-items:center;gap:9px;padding:0 ${L.tabPad};color:${tb.id === cur ? "var(--ink,#0F1222)" : "var(--ink2,#3B4157)"};font-size:${L.tabFont};font-weight:${tb.id === cur ? 800 : 600};letter-spacing:-0.01em;white-space:nowrap;text-decoration:none;`)}
                >
                  <span style={sx(`width:${L.tabTile};height:${L.tabTile};border-radius:9px;background:var(--tile,#E8E9F9);display:grid;place-items:center;flex:none;box-shadow:${tb.id === cur ? "0 0 0 2px #3A40C4" : "none"};`)}>
                    <img src={glyph(tb.id)} alt="" style={sx("width:82%;height:82%;display:block;")} />
                  </span>
                  <span>{toolNav(tb.id, locale).name}</span>
                  <span style={sx(`position:absolute;left:10px;right:10px;bottom:0;height:3px;border-radius:3px 3px 0 0;background:${tb.id === cur ? "#3A40C4" : "transparent"};`)} />
                </a>
              ),
            )}
          </div>
          {desk && active !== "tools" && (
            <button onClick={() => setFind(true)} className="fch-bd" style={sx("align-self:center;flex:none;display:flex;align-items:center;gap:9px;height:42px;padding:0 14px 0 12px;border:1px solid var(--line,#E1E4EE);border-radius:12px;background:var(--surface,#FFFFFF);font-family:inherit;font-size:14px;font-weight:700;color:var(--ink,#0F1222);cursor:pointer;white-space:nowrap;")}>
              <span style={mask("/art/i-search-ink.svg", "display:block;width:17px;height:17px;background:var(--ink,#0F1222);")} />
              {c.find}
              <span style={sx("display:grid;place-items:center;min-width:22px;height:22px;padding:0 6px;border-radius:6px;background:var(--hover,#E9EBF3);font-family:ui-monospace,monospace;font-size:12px;font-weight:700;color:var(--ink3,#5F6579);")}>⌘K</span>
            </button>
          )}
        </div>
      </div>
    </header>
    {find && <FindTools order={tabs.flatMap((x) => (x.kind === "tool" ? [x.id] : []))} locale={locale} onClose={() => setFind(false)} />}
    </>
  );
}

function FindTools({ locale, onClose, order }: { locale: Locale; onClose: () => void; order: ToolId[] }) {
  const c = COPY[locale];
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const norm = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const items = (Object.keys(TOOL_NAV) as ToolId[]).sort((a, b) => (order.indexOf(a) + 99) % 99 - (order.indexOf(b) + 99) % 99).map((id) => ({ id, ...toolNav(id, locale) })).filter((t) => norm(`${t.name} ${t.desc}`).includes(norm(q.trim())));
  const cur = Math.min(sel, Math.max(items.length - 1, 0));
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowDown" && items.length) { e.preventDefault(); setSel((cur + 1) % items.length); }
      else if (e.key === "ArrowUp" && items.length) { e.preventDefault(); setSel((cur - 1 + items.length) % items.length); }
      else if (/^[1-6]$/.test(e.key) && !q && items[+e.key - 1]) { e.preventDefault(); window.location.href = routeForTool(items[+e.key - 1].id, locale); }
      else if (e.key === "Enter" && items[cur]) { e.preventDefault(); window.location.href = routeForTool(items[cur].id, locale); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  return (
    <div onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }} style={sx("position:fixed;inset:0;z-index:100;background:var(--shadow,rgba(15,18,34,.28));display:flex;align-items:flex-start;justify-content:center;padding:max(16px,9vh) 16px 16px;")}>
      <div role="dialog" aria-modal="true" aria-label={c.find} style={sx("width:100%;max-width:720px;max-height:min(640px,82vh);display:flex;flex-direction:column;background:var(--surface,#FFFFFF);border:1px solid var(--line,#E1E4EE);border-radius:18px;box-shadow:0 24px 60px var(--shadow,rgba(15,18,34,.28));overflow:hidden;color:var(--ink,#0F1222);")}>
        <div style={sx("margin:14px 14px 6px;display:flex;align-items:center;gap:10px;height:52px;padding:0 12px 0 16px;border:1px solid var(--line,#E1E4EE);border-radius:14px;background:var(--surface,#FFFFFF);")}>
          <span style={mask("/art/i-search-ink.svg", "display:block;flex:none;width:19px;height:19px;background:var(--ink3,#5F6579);")} />
          <input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setSel(0); }} placeholder={c.ph} aria-label={c.find} style={sx("flex:1;min-width:0;border:0;outline:0;background:transparent;font:inherit;font-size:16px;font-weight:500;color:var(--ink,#0F1222);")} />
          <button onClick={onClose} aria-label={c.close} style={sx("flex:none;height:22px;min-width:22px;padding:0 6px;border:0;border-radius:6px;background:var(--hover,#E9EBF3);font-family:ui-monospace,monospace;font-size:12px;font-weight:700;color:var(--ink3,#5F6579);cursor:pointer;")}>esc</button>
        </div>
        <div style={sx("overflow-y:auto;padding:8px 8px 12px;")}>
          {!q && items.length > 0 && <div style={sx("padding:10px 12px 6px;font-size:13px;font-weight:700;color:var(--ink3,#5F6579);")}>{c.sug}</div>}
          <div style={sx("display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:2px 8px;")}>
          {items.length === 0 && <p style={sx("margin:0;padding:22px 12px;font-size:15px;color:var(--ink3,#5F6579);")}>{c.none}</p>}
          {items.map((t, i) => (
            <a key={t.id} href={routeForTool(t.id, locale)} className="fch-tab" onMouseEnter={() => setSel(i)} style={sx(`display:flex;align-items:center;gap:14px;padding:10px 12px;border-radius:12px;text-decoration:none;color:var(--ink,#0F1222);background:${i === cur ? "var(--hover,#E9EBF3)" : "transparent"};`)}>
              <span style={sx("width:44px;height:44px;flex:none;border-radius:12px;background:var(--tile,#E8E9F9);display:grid;place-items:center;")}>
                <img src={glyph(t.id)} alt="" style={sx("width:82%;height:82%;display:block;")} />
              </span>
              <span style={sx("display:flex;flex-direction:column;gap:2px;min-width:0;flex:1;")}>
                <span style={sx("font-size:16px;font-weight:800;letter-spacing:-0.01em;")}>{t.name}</span>
                <span style={sx("font-size:14px;color:var(--ink3,#5F6579);")}>{t.desc}</span>
              </span>
              {!q && <span style={sx("margin-left:auto;flex:none;display:grid;place-items:center;min-width:22px;height:22px;border:1px solid var(--line2,#C9CEDB);border-radius:6px;font-family:ui-monospace,monospace;font-size:12px;color:var(--ink3,#5F6579);")}>{i + 1}</span>}
            </a>
          ))}
          </div>
        </div>
        <div style={sx("display:flex;align-items:center;gap:16px;padding:13px 18px;border-top:1px solid var(--line,#E1E4EE);font-family:ui-monospace,monospace;font-size:12px;color:var(--ink3,#5F6579);")}>
          <span>↑↓ {c.mv}</span><span>↵ {c.op}</span><span>{c.jp}</span><span>{c.cl}</span>
          <a href={routeFor("tools", locale)} style={sx("margin-left:auto;font-family:inherit;font-size:14px;font-weight:800;color:var(--ink,#0F1222);text-decoration:none;white-space:nowrap;")}>{c.seeAll} →</a>
        </div>
      </div>
    </div>
  );
}

export function SiteFooter({ ch, locale, here }: { ch: Chrome; locale: Locale; here?: string }) {
  const { L, mob, narrow, theme } = ch;
  const c = COPY[locale];
  const footerPad = mob || narrow ? L.footPad : "110px clamp(24px,3vw,64px) 44px";
  const goLocale = (target: Locale) => {
    if (target !== locale) window.location.href = `${alternateOf(window.location.pathname)}${theme === "dark" ? "?theme=dark" : ""}`;
  };
  return (
    <footer style={sx(`position:relative;margin-top:${L.footTop};background:var(--foot,#0F1222);color:#F7F8FC;`)}>
      <Sleeper L={L} />
      <div style={sx(`width:100%;padding:${footerPad};display:flex;flex-direction:column;align-items:center;text-align:center;gap:28px;`)}>
        <div style={sx("display:flex;flex-direction:column;align-items:center;gap:10px;")}>
          <span style={sx(`font-size:${L.footWord};font-weight:800;letter-spacing:-0.045em;line-height:1;`)}>FreeCrow</span>
          <span style={sx("font-size:17px;line-height:1.5;color:#A9AEC2;max-width:440px;text-wrap:balance;")}>{c.pitch}</span>
        </div>
        <div style={sx("display:flex;flex-direction:column;align-items:center;gap:18px;width:100%;")}>
          <span style={sx("font-size:15px;font-weight:700;color:#A9AEC2;")}>{c.used}</span>
          <div style={sx(`display:grid;grid-template-columns:${L.footCols};justify-content:center;gap:10px;width:100%;`)}>
            {POP_IDS.slice(0, 6).map((fid) => (
              <a key={fid} href={routeForTool(fid, locale)} className="fch-ft" style={sx("display:flex;flex-direction:column;align-items:center;gap:10px;padding:16px 8px 14px;border-radius:16px;border:1px solid rgba(247,248,252,.14);background:rgba(247,248,252,.05);color:#F7F8FC;font-size:14px;line-height:1.25;font-weight:600;text-align:center;text-wrap:balance;text-decoration:none;")}>
                <span style={sx("width:46px;height:46px;border-radius:12px;background:#E8E9F9;display:grid;place-items:center;")}>
                  <img src={glyph(fid)} alt="" style={sx("width:38px;height:38px;display:block;")} />
                </span>
                {toolNav(fid, locale).name}
              </a>
            ))}
          </div>
          <a href={routeFor("tools", locale)} className="fch-fa" style={sx("display:flex;align-items:center;gap:8px;font-size:15px;font-weight:700;color:#F7F8FC;text-decoration:none;")}>
            {c.all}<span style={mask("/art/i-arrow-ink.svg", "display:block;width:16px;height:16px;background:currentColor;")} />
          </a>
        </div>
        <div style={sx("width:100%;height:1px;background:rgba(247,248,252,.12);")} />
        <nav style={sx("display:flex;flex-direction:column;align-items:center;gap:16px;width:100%;")}>
          {FOOT_GROUPS[locale].map(([title, links], i) => (
            <div key={title} style={sx(`display:flex;flex-wrap:wrap;justify-content:center;gap:10px ${i ? "22px" : "30px"};max-width:760px;`)}>
              {links.map(([label, page]) => {
                const href = routeFor(page, locale);
                return (
                  <a key={page} href={href} aria-current={href === here ? "page" : undefined} className="fch-fl" style={sx(`font-size:${i ? "13px" : "14.5px"};font-weight:600;color:${href === here ? "#F7F8FC" : i ? "#8C92A8" : "#A9AEC2"};text-decoration:none;`)}>{label}</a>
                );
              })}
            </div>
          ))}
        </nav>
        <div style={sx("display:flex;flex-direction:column;align-items:center;gap:14px;")}>
          <div style={sx("display:flex;gap:2px;padding:3px;border:1px solid rgba(247,248,252,.16);border-radius:12px;")}>
            <button onClick={() => goLocale("en")} aria-pressed={locale === "en"} style={sx(`height:32px;min-width:42px;border:0;border-radius:9px;background:${locale === "en" ? "#F7F8FC" : "transparent"};color:${locale === "en" ? "#0F1222" : "#A9AEC2"};font-size:12.5px;font-weight:800;cursor:${locale === "en" ? "default" : "pointer"};`)}>EN</button>
            <button onClick={() => goLocale("es")} aria-pressed={locale === "es"} style={sx(`height:32px;min-width:42px;border:0;border-radius:9px;background:${locale === "es" ? "#F7F8FC" : "transparent"};color:${locale === "es" ? "#0F1222" : "#A9AEC2"};font-size:12.5px;font-weight:800;cursor:${locale === "es" ? "default" : "pointer"};`)}>ES</button>
          </div>
          <span style={sx(`${MONO}font-size:12px;line-height:1.6;color:#8C92A8;text-wrap:balance;`)}>© 2026 FreeCrow · {c.copyright}</span>
        </div>
      </div>
    </footer>
  );
}

export function PageFrame({ ch, locale = "es", cur, active, here, label, children }: { ch: Chrome; locale?: Locale; cur?: ToolId; active?: "tools" | "prin"; here?: string; label: string; children: ReactNode }) {
  const { L, desk, narrow, rootStyle } = ch;
  return (
    <div data-screen-label={label} style={rootStyle}>
      <SiteHeader ch={ch} locale={locale} cur={cur} active={active} />
      <div style={sx(`max-width:${L.max};margin:0 auto;padding:0 ${L.padX};display:grid;grid-template-columns:${L.cols};gap:40px;justify-content:space-between;align-items:start;`)}>
        {desk && !narrow && <Rail locale={locale} />}
        {children}
        {desk && !narrow && <Rail locale={locale} />}
      </div>
      <SiteFooter ch={ch} locale={locale} here={here} />
    </div>
  );
}
