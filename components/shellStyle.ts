import type { LogKind } from "./useToolRun";

export type Theme = "light" | "dark";

const OUTLINE = "#D6DAE6";

export const THEMES: Record<Theme, Record<string, string>> = {
  light: {
    bg: "#F7F8FC", surface: "#FFFFFF", sunk: "#EEF0F6", hover: "#E9EBF3", line: "#E1E4EE", line2: "#C9CEDB",
    ink: "#0F1222", ink2: "#3B4157", ink3: "#5F6579", inv: "#F7F8FC", priHover: "#2F35A8", priText: "#3A40C4", priTint: "#E8E9F9",
    tile: "#E8E9F9", stage: "#EEF0F6", floor: "#E1E4EE", mark: "rgba(245,165,36,.42)", headerBg: "rgba(247,248,252,.9)",
    foot: "#0F1222", adA: "#EAECF3", adB: "#F7F8FC", shadow: "rgba(15,18,34,.28)", crow: "none", sbThumb: "#3A40C4",
  },
  dark: {
    bg: "#0F1222", surface: "#171B2E", sunk: "#1D2238", hover: "#232842", line: "#283049", line2: "#3A425F",
    ink: "#F7F8FC", ink2: "#C3C7D6", ink3: "#9399AE", inv: "#0F1222", priHover: "#4C52D6", priText: "#A3A7F8", priTint: "#242962",
    tile: "#DDDFF3", stage: "#D9DCE7", floor: "#C8CCDA", mark: "rgba(245,165,36,.4)", headerBg: "rgba(15,18,34,.88)",
    foot: "#080A15", adA: "#191E33", adB: "#12162A", shadow: "rgba(0,0,0,.6)", sbThumb: "#6C72EE",
    crow: `drop-shadow(1.5px 0 0 ${OUTLINE}) drop-shadow(-1.5px 0 0 ${OUTLINE}) drop-shadow(0 1.5px 0 ${OUTLINE}) drop-shadow(0 -1.5px 0 ${OUTLINE})`,
  },
};

export const LD = {
  max: "none", padX: "clamp(12px,1vw,24px)", cols: "160px minmax(0,1200px) 160px", heroTop: "64px", h1: "76px", h1Max: "720px", factsTop: "26px", factCols: "repeat(4,auto)", factGap: "12px 40px", factFont: "17px", factWs: "nowrap", sub: "19px", subMax: "560px",
  barPad: "24px", barH: "60px", barFade: "none", tabPad: "12px", tabFont: "14.5px", tabTile: "34px",
  cardTop: "60px", cardPad: "18px 20px", dropH: "176px", dzTitle: "20px", doneTitle: "21px",
  optTop: "16px", optSel: "1 1 200px", optSeg: "0 1 280px", optTog: "0 0 auto", ctaW: "auto", btnFlex: "0 0 auto",
  progCols: "minmax(0,1fr) auto", stepsPadL: "22px", stepsBorder: "1px solid var(--line,#E1E4EE)", stepsW: "auto", stepFlex: "0 0 auto", stepWs: "nowrap", conn: "block", pctFont: "32px",
  ctrCols: "repeat(4,minmax(0,1fr))", ctrN: 4, waveH: "26px", bars: 88, slowCols: "repeat(3,minmax(0,1fr))",
  doneCols: "minmax(0,1fr) minmax(0,1fr)", againW: "auto", dlCols: "minmax(0,1fr)", errCols: "minmax(0,220px) minmax(0,1fr)", optSegS: "0 1 150px",
  logH: "96px", logTs: "92px", logWide: true,
  liveH: 78, liveHSlow: 50, doneH: "220px", cueCol: "156px minmax(0,1fr)", cueDir: "column", bannerAR: "16 / 5", bannerLabel: "16:5",
  ad1W: "728px", ad1H: "90px", ad1Label: "728 × 90", ad2Top: "96px", ad2W: "728px", ad2H: "90px", ad2Label: "728 × 90",
  secGap: "120px", h2: "56px", h3: "23px", body: "18px",
  hubMargin: "36px 0 0", seeAllTop: "28px", hubPad: "0", hubCols: "repeat(3,minmax(0,1fr))", hubFlow: "row", hubAutoCol: "auto", hubOverflow: "visible", hubOverflowY: "visible",
  howCols: "repeat(3,minmax(0,1fr))", howGap: "24px", howDir: "column", howInner: "20px", howAlign: "stretch", howStageW: "100%", howAR: "4 / 3", howNum: "14px", howNumPos: "16px", stepBody: "16px",
  faqCols: "300px minmax(0,1fr)", faqGap: "48px", faqTitleMax: "300px", faqPad: "6px 28px", faqRow: "22px 0", faqQ: "19px",
  footTop: "210px", footPad: "110px 40px 44px", footWord: "44px", sleepW: 170, footCols: "repeat(6,minmax(0,132px))",
  perchW: 120, perchR: 28, bubMax: 330, bubFont: 14, confD: 88,
};

export type Layout = typeof LD;

export const LT: Layout = {
  ...LD, max: "1100px", padX: "32px", cols: "minmax(0,1fr)", h1: "64px", h2: "48px",
  faqCols: "260px minmax(0,1fr)", faqTitleMax: "260px", barFade: "linear-gradient(90deg,#000 92%,transparent)",
};

export const LM: Layout = {
  max: "none", padX: "20px", cols: "minmax(0,1fr)", heroTop: "32px", h1: "44px", h1Max: "none", factsTop: "22px", factCols: "repeat(2,minmax(0,1fr))", factGap: "12px 18px", factFont: "15px", factWs: "normal", sub: "17px", subMax: "none",
  barPad: "8px", barH: "54px", barFade: "linear-gradient(90deg,#000 86%,transparent)", tabPad: "10px", tabFont: "14px", tabTile: "30px",
  cardTop: "118px", cardPad: "14px", dropH: "200px", dzTitle: "19px", doneTitle: "19px",
  optTop: "14px", optSel: "1 1 100%", optSeg: "1 1 100%", optTog: "1 1 100%", ctaW: "100%", btnFlex: "1 1 100%",
  progCols: "minmax(0,1fr)", stepsPadL: "0px", stepsBorder: "none", stepsW: "100%", stepFlex: "1 1 0", stepWs: "normal", conn: "none", pctFont: "30px",
  ctrCols: "repeat(2,minmax(0,1fr))", ctrN: 2, waveH: "24px", bars: 44, slowCols: "minmax(0,1fr)",
  doneCols: "minmax(0,1fr)", againW: "100%", dlCols: "minmax(0,1fr)", errCols: "minmax(0,1fr)", optSegS: "1 1 100%",
  logH: "152px", logTs: "58px", logWide: false,
  liveH: 118, liveHSlow: 88, doneH: "260px", cueCol: "minmax(0,1fr)", cueDir: "row", bannerAR: "16 / 9", bannerLabel: "16:9",
  ad1W: "320px", ad1H: "100px", ad1Label: "320 × 100", ad2Top: "72px", ad2W: "300px", ad2H: "250px", ad2Label: "300 × 250",
  secGap: "96px", h2: "36px", h3: "19px", body: "16px",
  hubMargin: "28px -20px 0", seeAllTop: "10px", hubPad: "4px 20px 16px", hubCols: "none", hubFlow: "column", hubAutoCol: "82%", hubOverflow: "auto", hubOverflowY: "hidden",
  howCols: "1fr", howGap: "14px", howDir: "row", howInner: "16px", howAlign: "center", howStageW: "128px", howAR: "1 / 1", howNum: "11px", howNumPos: "9px", stepBody: "15px",
  faqCols: "1fr", faqGap: "26px", faqTitleMax: "250px", faqPad: "2px 18px", faqRow: "18px 0", faqQ: "17px",
  footTop: "150px", footPad: "86px 20px 36px", footWord: "34px", sleepW: 132, footCols: "repeat(3,minmax(0,1fr))",
  perchW: 96, perchR: 8, bubMax: 170, bubFont: 13, confD: 60,
};

export type PoseKey = "idle" | "prep" | "proc" | "fin" | "done" | "think";

export const POSE: Record<PoseKey, { src: string; flip: boolean; foot: number; s: number; bx: number; anim: string }> = {
  idle: { src: "/art/crow-perch-look.svg", flip: true, foot: 0.955, s: 1, bx: 0.1, anim: "fcBreath 4s ease-in-out infinite" },
  prep: { src: "/art/crow-pillo-carga.svg", flip: true, foot: 0.905, s: 1.05, bx: 0.085, anim: "fcBreath 3s ease-in-out infinite" },
  proc: { src: "/art/crow-pillo-procesa.svg", flip: true, foot: 0.89, s: 1.1, bx: 0.03, anim: "fcBreath 3.2s ease-in-out infinite" },
  fin: { src: "/art/crow-listo-ok.svg", flip: true, foot: 0.95, s: 1, bx: 0.19, anim: "fcBreath 3.4s ease-in-out infinite" },
  done: { src: "/art/crow-celebrate.svg", flip: false, foot: 0.965, s: 1, bx: 0.09, anim: "none" },
  think: { src: "/art/crow-think.svg", flip: true, foot: 0.945, s: 1, bx: 0.19, anim: "fcBreath 3.6s ease-in-out infinite" },
};

export const LOG_KIND: Record<LogKind, [string, string, string, string]> = {
  cmd: ["$", "var(--priText,#3A40C4)", "transparent", "var(--ink,#0F1222)"],
  out: ["", "var(--ink2,#3B4157)", "transparent", "var(--ink2,#3B4157)"],
  cmt: ["#", "var(--ink3,#5F6579)", "transparent", "var(--priText,#3A40C4)"],
  ok: ["[  OK  ]", "var(--priText,#3A40C4)", "transparent", "var(--ink,#0F1222)"],
  warn: ["[AVISO]", "var(--ink,#0F1222)", "var(--mark,rgba(245,165,36,.42))", "var(--ink,#0F1222)"],
  err: ["[ERROR]", "#0F1222", "#F5A524", "var(--ink,#0F1222)"],
};

export const glyph = (id: string) => `/art2/glyph-${id}.svg`;
export const scene = (id: string) => `/art2/scene-${id}.svg`;
