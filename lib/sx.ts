import type { CSSProperties } from "react";

const cache = new Map<string, CSSProperties>();

const camel = (prop: string) =>
  prop.startsWith("--")
    ? prop
    : prop.replace(/^-(webkit|moz)-/, (_, p: string) => `${p[0].toUpperCase()}${p.slice(1)}-`).replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

export function sx(css: string): CSSProperties {
  const hit = cache.get(css);
  if (hit) return hit;
  const out: Record<string, string> = {};
  for (const decl of css.split(";")) {
    const i = decl.indexOf(":");
    if (i < 0) continue;
    const prop = decl.slice(0, i).trim();
    if (prop) out[camel(prop)] = decl.slice(i + 1).trim();
  }
  if (cache.size > 4000) cache.clear();
  cache.set(css, out);
  return out;
}
