import { createElement as h, Fragment, type CSSProperties, type ReactNode } from "react";
import type { Locale } from "@/lib/i18n";
import type { ToolId } from "@/lib/tools";

type Style = CSSProperties & Record<`--${string}`, string | number>;
type Palette = Record<"ground" | "line" | "surface" | "ink" | "ink2" | "ink3" | "mute" | "pri" | "amber" | "amberSoft" | "tile" | "dot" | "screen" | "screenLine" | "screenMute" | "frameA" | "frameB" | "cap" | "shadow", string>;

const p: Palette = {
  ground: "var(--sunk,#EEF0F6)", line: "var(--line,#E1E4EE)", surface: "var(--surface,#FFFFFF)", ink: "var(--ink,#0F1222)", ink2: "var(--ink2,#3B4157)", ink3: "var(--ink3,#5F6579)", mute: "var(--line2,#C9CEDB)",
  pri: "light-dark(var(--pri,#3A40C4),#6C72EE)", amber: "var(--accent,#F5A524)", amberSoft: "light-dark(rgba(245,165,36,.24),rgba(245,165,36,.18))", tile: "var(--tile,#E8E9F9)", dot: "light-dark(rgba(15,18,34,.07),rgba(247,248,252,.05))",
  screen: "#0F1222", screenLine: "light-dark(#0F1222,#3A425F)", screenMute: "#3A425F", frameA: "light-dark(#3A40C4,#6C72EE)", frameB: "#242962", cap: "#F7F8FC", shadow: "light-dark(rgba(15,18,34,.22),rgba(0,0,0,.5))",
};

const A = (n: string, d: number, delay = 0, ease = "ease-in-out") => `${n} ${d}s ${ease} ${delay}s infinite`;
const st = (style: Style) => style;
const keyed = (key: string, child: ReactNode) => h(Fragment, { key }, child);
const mask = (src: string, size: string, color: string, extra: Style = {}) => h("span", { style: st({ display: "block", flex: "none", width: size, height: size, background: color, WebkitMask: `url(${src}) center/contain no-repeat`, mask: `url(${src}) center/contain no-repeat`, ...extra }) });
const wave = (n: number, seed: number, min = .2) => Array.from({ length: n }, (_, i) => {
  const v = Math.min(1, Math.abs(Math.sin(i * 1.37 + seed) * .62 + Math.sin(i * .41 + seed * 1.9) * .38));
  return min + (1 - min) * v;
});
const fill = (kids: ReactNode[]) => h("div", { style: { width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between" } }, ...kids);
const tri = (w: string, hh: string, color: string, extra: Style = {}) => h("span", { style: st({ position: "absolute", width: w, height: hh, background: color, clipPath: "polygon(0 0,100% 50%,0 100%)", ...extra }) });

const visuals: Record<ToolId, (p: Palette) => ReactNode> = {
  transcribe: (p) => {
    const bars = wave(18, .6).map((v, i) => h("span", { key: i, style: { width: "1.25cqw", height: `${v * 100}%`, borderRadius: 99, background: p.pri, animation: A("fbBar", 1.6, -(i * .11)) } }));
    const lines = [.94, .8, .88, .52].map((w, i) => h("div", { key: i, style: { display: "flex", alignItems: "center", gap: "1cqw", height: "1.7cqw", width: `${w * 100}%`, transformOrigin: "left center", animation: A("fbType", 6.5, i * .55, "ease-out") } },
      h("span", { style: { flex: "none", width: "4.4cqw", height: "100%", borderRadius: 99, background: p.pri } }), h("span", { style: { flex: 1, height: "100%", borderRadius: 99, background: p.mute } }), i === 3 ? h("span", { style: { flex: "none", width: ".5cqw", height: "3cqw", borderRadius: 2, background: p.ink, animation: A("fbBlink", 1, 0, "steps(1)") } }) : null));
    return fill([h("div", { key: "bars", style: { display: "flex", alignItems: "center", justifyContent: "space-between", width: "36cqw", height: "24cqw" } }, ...bars), keyed("arrow", mask("/art/i-arrow-ink.svg", "3.8cqw", p.ink3, { animation: A("fbNudgeX", 2.4) })), h("div", { key: "lines", style: { flex: "none", width: "44cqw", height: "27cqw", padding: "0 3.4cqw", display: "flex", flexDirection: "column", justifyContent: "center", gap: "2.2cqw", background: p.surface, border: `1px solid ${p.line}`, borderRadius: "2cqw", boxShadow: `0 1.6cqw 3.4cqw -2cqw ${p.shadow}` } }, ...lines)]);
  },
  subtitles: (p) => {
    const cap = (ws: number[], anim: string, opacity: number) => h("div", { style: { position: "absolute", left: 0, right: 0, bottom: "4.6cqw", display: "flex", flexDirection: "column", alignItems: "center", gap: ".9cqw", opacity, animation: anim } }, ...ws.map((w, i) => h("span", { key: i, style: { width: `${w}cqw`, height: "2cqw", borderRadius: ".5cqw", background: p.cap } })));
    const screen = h("div", { key: "screen", style: { position: "relative", flex: "none", width: "50cqw", height: "28.125cqw", borderRadius: "2cqw", background: p.screen, boxShadow: `inset 0 0 0 1px ${p.screenLine}`, overflow: "hidden" } }, tri("3.4cqw", "4cqw", p.screenMute, { left: "50%", top: "38%", transform: "translate(-40%,-50%)" }), cap([30, 19], A("fbCapA", 5, 0, "linear"), 1), cap([26], A("fbCapB", 5, 0, "linear"), 0), h("div", { style: { position: "absolute", left: "2.6cqw", right: "2.6cqw", bottom: "2cqw", height: ".6cqw", borderRadius: 99, background: p.screenMute, overflow: "hidden" } }, h("span", { style: { display: "block", height: "100%", background: p.amber, transformOrigin: "left center", transform: "scaleX(.45)", animation: A("fbProg", 10, 0, "linear") } })));
    const cues = [22, 15, 19].map((w, i) => h("div", { key: i, style: st({ "--hl": p.pri, "--ln": p.line, height: "7.4cqw", padding: "0 2.2cqw", display: "flex", alignItems: "center", gap: "1.8cqw", background: p.surface, border: `.3cqw solid ${i === 0 ? p.pri : p.line}`, borderRadius: "1.8cqw", animation: A("fbCue", 7.5, i * 2.5, "linear") }) }, h("span", { style: { flex: "none", width: "5cqw", height: "1.6cqw", borderRadius: 99, background: p.pri } }), h("span", { style: { flex: "none", width: `${w}cqw`, height: "1.6cqw", borderRadius: 99, background: p.mute } })));
    return fill([screen, h("div", { key: "cues", style: { flex: "none", width: "38cqw", display: "flex", flexDirection: "column", gap: "1.4cqw" } }, ...cues)]);
  },
  "video-to-mp3": (p) => {
    const holes = (top: boolean) => h("span", { style: { position: "absolute", left: 0, right: 0, [top ? "top" : "bottom"]: "1.6cqw", height: "2cqw", background: `repeating-linear-gradient(90deg,${p.screenMute} 0 1.6cqw,transparent 1.6cqw 3.5cqw)` } });
    const frames = Array.from({ length: 8 }, (_, i) => h("span", { key: i, style: { flex: "none", width: "9cqw", height: "13.5cqw", margin: "0 .75cqw", borderRadius: ".8cqw", background: i % 2 ? p.frameB : p.frameA } }));
    const film = h("div", { key: "film", style: { position: "relative", flex: "none", width: "42cqw", height: "24cqw", borderRadius: "1.8cqw", background: p.screen, boxShadow: `inset 0 0 0 1px ${p.screenLine}`, overflow: "hidden" } }, h("div", { style: { position: "absolute", top: 0, bottom: 0, left: 0, width: "84cqw", display: "flex", alignItems: "center", animation: A("fbFilm", 8, 0, "linear") } }, holes(true), ...frames, holes(false)));
    const dots = h("div", { key: "dots", style: { display: "flex", gap: "1.2cqw" } }, ...[0, 1, 2].map((i) => h("span", { key: i, style: { width: "1.5cqw", height: "1.5cqw", borderRadius: "50%", background: p.pri, animation: A("fbDot", 1.4, i * .22) } })));
    const ring = (inset: string) => h("span", { style: { position: "absolute", inset, borderRadius: "50%", border: `.25cqw solid ${p.screenMute}` } });
    const disc = h("div", { style: { position: "relative", flex: "none", width: "24cqw", height: "24cqw", borderRadius: "50%", background: p.screen, boxShadow: `inset 0 0 0 1px ${p.screenLine}` } }, h("div", { style: { position: "absolute", inset: 0, animation: A("fbSpin", 5, 0, "linear") } }, ring("2.4cqw"), ring("4.8cqw"), h("span", { style: { position: "absolute", inset: "7.2cqw", borderRadius: "50%", background: p.pri } }), h("span", { style: { position: "absolute", top: "8.3cqw", left: "50%", width: "1.4cqw", height: "1.4cqw", marginLeft: "-.7cqw", borderRadius: "50%", background: p.amber } }), h("span", { style: { position: "absolute", inset: "10.9cqw", borderRadius: "50%", background: p.ground } })));
    const bars = h("div", { style: { display: "flex", alignItems: "center", gap: "1cqw", height: "16cqw" } }, ...[.45, .8, 1, .65, .9, .5, .7].map((v, i) => h("span", { key: i, style: { width: "1.3cqw", height: `${v * 100}%`, borderRadius: 99, background: p.pri, animation: A("fbBar", 1.4, -(i * .17)) } })));
    return fill([film, dots, h("div", { key: "disc", style: { display: "flex", alignItems: "center", gap: "2.6cqw" } }, disc, bars)]);
  },
  "audio-converter": (p) => {
    const wA = wave(13, 2.1, .25).map((v, i) => h("span", { key: i, style: { width: "1.6cqw", height: `${v * 100}%`, borderRadius: ".35cqw", background: p.ink3, animation: A("fbBar", 1.3, -(i * .13)) } }));
    const wB = Array.from({ length: 13 }, (_, i) => .3 + .7 * Math.abs(Math.sin(i * .48 + .4))).map((v, i) => h("span", { key: i, style: { width: "1.6cqw", height: `${v * 100}%`, borderRadius: 99, background: p.pri, animation: A("fbBar", 1.3, -(i * .13) - .65) } }));
    const grp = (kids: ReactNode[]) => h("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", width: "30cqw", height: "22cqw" } }, ...kids);
    const ring = h("div", { style: { position: "relative", flex: "none", width: "20cqw", height: "20cqw", borderRadius: "50%", background: p.surface, border: `1.1cqw solid ${p.mute}`, display: "grid", placeItems: "center" } }, h("span", { style: { position: "absolute", inset: "-1.1cqw", borderRadius: "50%", border: "1.1cqw solid transparent", borderTopColor: p.pri, borderRightColor: p.pri, animation: A("fbSpin", 2.6, 0, "linear") } }), mask("/art/i-arrow-ink.svg", "6.4cqw", p.pri));
    return fill([keyed("a", grp(wA)), keyed("ring", ring), keyed("b", grp(wB))]);
  },
  "video-compressor": (p) => {
    const corner = (pos: Style, r: number, tx: string, ty: string) => mask("/art/i-chev-ink.svg", "4cqw", p.ink3, { position: "absolute", ...pos, "--r": `${r}deg`, "--tx": tx, "--ty": ty, transform: `translate(${tx},${ty}) rotate(${r}deg)`, animation: A("fbPinch", 4.8) });
    const frame = h("div", { key: "frame", style: { position: "relative", flex: "none", width: "48cqw", height: "27cqw", marginLeft: "3cqw" } }, h("span", { style: { position: "absolute", inset: 0, borderRadius: "2cqw", border: `.35cqw dashed ${p.mute}` } }), h("div", { style: { position: "absolute", inset: 0, borderRadius: "2cqw", background: p.pri, transform: "scale(.62)", animation: A("fbSquash", 4.8) } }, tri("4.6cqw", "5.4cqw", "#FFFFFF", { left: "50%", top: "50%", transform: "translate(-40%,-50%)" })), corner({ left: "-2.8cqw", top: "-2.8cqw" }, -45, "1.4cqw", "1.4cqw"), corner({ right: "-2.8cqw", top: "-2.8cqw" }, 45, "-1.4cqw", "1.4cqw"), corner({ right: "-2.8cqw", bottom: "-2.8cqw" }, 135, "-1.4cqw", "-1.4cqw"), corner({ left: "-2.8cqw", bottom: "-2.8cqw" }, -135, "1.4cqw", "-1.4cqw"));
    const bar = (color: string, extra: Style) => h("div", { style: { display: "flex", alignItems: "center", gap: "2cqw" } }, mask("/art/i-file-ink.svg", "3.8cqw", color), h("div", { style: { flex: 1, height: "2.4cqw" } }, h("span", { style: st({ display: "block", width: "100%", height: "100%", borderRadius: 99, background: color, transformOrigin: "left center", ...extra }) })));
    return fill([frame, h("div", { key: "bars", style: { flex: "none", width: "36cqw", display: "flex", flexDirection: "column", gap: "3cqw" } }, bar(p.mute, {}), bar(p.pri, { transform: "scaleX(.55)", animation: A("fbShrink", 4.8) }))]);
  },
  "audio-cutter": (p) => {
    const N = 46, bw = 1.15, s = 15, e = 30, step = (100 - bw) / (N - 1), pad = .9;
    const left = s * step - pad, width = (e - s) * step + bw + 2 * pad;
    const bars = wave(N, 3.3, .18).map((v, i) => { const on = i >= s && i <= e; return h("span", { key: i, style: { width: `${bw}cqw`, height: `${v * 100}%`, borderRadius: 99, background: on ? p.pri : p.mute, animation: on ? A("fbBar", 1.8, -(i * .12)) : "none" } }); });
    const handle = (x: number) => h("span", { style: { position: "absolute", top: 0, bottom: 0, left: `${x}cqw`, width: ".6cqw", marginLeft: "-.3cqw", borderRadius: 99, background: p.amber } }, h("span", { style: { position: "absolute", left: "50%", top: "50%", width: "2.2cqw", height: "6.4cqw", transform: "translate(-50%,-50%)", borderRadius: 99, background: p.amber } }));
    return h("div", { style: { position: "relative", width: "100%", height: "100%" } }, h("span", { style: { position: "absolute", top: "2.6cqw", bottom: "2.6cqw", left: `${left}cqw`, width: `${width}cqw`, borderRadius: "1.2cqw", background: p.amberSoft } }), h("div", { style: { position: "absolute", top: "2.6cqw", bottom: "2.6cqw", left: 0, right: 0, display: "flex", alignItems: "center", justifyContent: "space-between" } }, ...bars), h("span", { style: st({ position: "absolute", top: "1.2cqw", bottom: "1.2cqw", width: ".4cqw", marginLeft: "-.2cqw", borderRadius: 99, background: p.ink, left: `${left + width * .4}cqw`, "--a": `${left + 1}cqw`, "--b": `${left + width - 1}cqw`, animation: A("fbPlay", 4, 0, "linear") }) }), handle(left), handle(left + width));
  },
};

const tools: Record<ToolId, { name: string; phrase: string }> = {
  transcribe: { name: "Transcriptor", phrase: "Voz a texto" }, subtitles: { name: "Subtítulos", phrase: "Al ritmo del vídeo" }, "video-to-mp3": { name: "Vídeo a MP3", phrase: "Extrae el audio" }, "audio-converter": { name: "Conversor de audio", phrase: "De un formato a otro" }, "video-compressor": { name: "Compresor de vídeo", phrase: "Más ligero para enviar" }, "audio-cutter": { name: "Cortar audio", phrase: "Quédate con el trozo justo" },
};

const toolsEn: Record<ToolId, { name: string; phrase: string }> = {
  transcribe: { name: "Transcriber", phrase: "Speech to text" }, subtitles: { name: "Subtitles", phrase: "In sync with the video" }, "video-to-mp3": { name: "Video to MP3", phrase: "Pull out the audio" }, "audio-converter": { name: "Audio converter", phrase: "From one format to another" }, "video-compressor": { name: "Video compressor", phrase: "Lighter to send" }, "audio-cutter": { name: "Audio cutter", phrase: "Keep just the right piece" },
};

function BannerLayout({ tool, desk, locale }: { tool: ToolId; desk: boolean; locale: Locale }) {
  const t = (locale === "en" ? toolsEn : tools)[tool];
  const tile = (size: string, radius: string) => h("span", { style: { flex: "none", width: size, height: size, borderRadius: radius, background: p.tile, display: "grid", placeItems: "center" } }, h("img", { src: `/art2/glyph-${tool}.svg`, alt: "", style: { width: "82%", height: "82%", display: "block" } }));
  const name = (fontSize: string) => h("span", { style: { fontSize, fontWeight: 800, letterSpacing: "-.035em", lineHeight: 1.05, color: p.ink } }, t.name);
  const phrase = (fontSize: string) => h("span", { style: { fontSize, fontWeight: 500, lineHeight: 1.3, color: p.ink2 } }, t.phrase);
  const pulse = (size: string) => h("span", { style: { flex: "none", width: size, height: size, borderRadius: "50%", background: p.amber, animation: A("fbPulse", 1.6) } });
  const text = desk
    ? h("div", { style: { position: "absolute", left: "4.2cqw", top: 0, bottom: 0, width: "30cqw", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-start", gap: "1.4cqw" } }, tile("5.6cqw", "1.3cqw"), h("div", { style: { display: "flex", flexDirection: "column", gap: ".6cqw" } }, name("2.8cqw"), phrase("1.7cqw")), h("span", { style: { display: "inline-flex", alignItems: "center", gap: ".7cqw", padding: ".5cqw 1cqw", borderRadius: 99, background: p.surface, border: `1px solid ${p.line}`, fontFamily: "'JetBrains Mono',monospace", fontSize: "1.2cqw", fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", color: p.ink2, whiteSpace: "nowrap" } }, pulse(".8cqw"), (locale === "en" ? "In your browser" : "En tu navegador")))
    : h("div", { style: { position: "absolute", left: "5.5cqw", right: "5.5cqw", bottom: "5.5cqw", display: "flex", alignItems: "center", gap: "3cqw" } }, tile("10.5cqw", "2.6cqw"), h("div", { style: { display: "flex", flexDirection: "column", gap: ".8cqw", minWidth: 0 } }, name("5.8cqw"), phrase("4.1cqw")), h("span", { style: { marginLeft: "auto" } }), pulse("2.4cqw"));
  const boxStyle: CSSProperties = desk ? { position: "absolute", left: "37cqw", width: "58cqw", top: "50%", transform: "translateY(-50%)", aspectRatio: "3 / 1", containerType: "inline-size" } : { position: "absolute", left: "7cqw", width: "86cqw", top: "6.5cqw", aspectRatio: "3 / 1", containerType: "inline-size" };
  return h("div", { className: desk ? "fcb-layout-desk" : "fcb-layout-mob", style: { position: "absolute", inset: 0, containerType: "inline-size" } }, text, h("div", { style: boxStyle }, visuals[tool](p)));
}

export default function ToolBanner({ tool, locale = "es" }: { tool: ToolId; locale?: Locale }) {
  const t = (locale === "en" ? toolsEn : tools)[tool];
  return (
    <div data-fcb="" role="img" aria-label={`${t.name}: ${t.phrase}`} style={{ position: "relative", width: "100%", height: "100%", borderRadius: 14, overflow: "hidden", containerType: "inline-size", background: `radial-gradient(circle,${p.dot} 1px,transparent 1.3px) 0 0/16px 16px,${p.ground}`, boxShadow: `inset 0 0 0 1px ${p.line}`, fontFamily: "'Schibsted Grotesk',system-ui,sans-serif", WebkitFontSmoothing: "antialiased" }}>
      <BannerLayout tool={tool} desk locale={locale} />
      <BannerLayout tool={tool} desk={false} locale={locale} />
    </div>
  );
}
