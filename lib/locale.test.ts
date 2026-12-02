import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { alternateOf, PAGE_KEYS, routeFor } from "./locale";
import { shellUi, logUi } from "./ui";
import { TOOL_PAGES } from "./tools";
import { TOOL_PAGES_EN } from "./tools.en";
import { routeMetadata } from "./seo";


describe("rutas localizadas", () => {
  it("incluye todas las rutas españolas e inglesas del sitio", () => {
    expect(PAGE_KEYS).toHaveLength(18);
    expect(routeFor("transcriber", "es")).toBe("/transcriptor/");
    expect(routeFor("transcriber", "en")).toBe("/transcriber/");
    expect(routeFor("legal", "es")).toBe("/aviso-legal/");
    expect(routeFor("legal", "en")).toBe("/legal-notice/");
  });

  it("devuelve la página equivalente en el otro idioma", () => {
    for (const page of PAGE_KEYS) {
      const es = routeFor(page, "es");
      const en = routeFor(page, "en");
      expect(alternateOf(es)).toBe(en);
      expect(alternateOf(en)).toBe(es);
      expect(alternateOf(es.slice(0, -1))).toBe(en);
    }
  });
});

const keysOf = (o: unknown, p = ""): string[] =>
  o && typeof o === "object" ? Object.entries(o).flatMap(([k, v]) => keysOf(v, `${p}.${k}`)) : [p];

describe("versión inglesa", () => {
  it("existe una página por cada ruta inglesa", () => {
    for (const page of PAGE_KEYS) {
      const dir = routeFor(page, "en").replace(/^\/|\/$/g, "");
      expect(existsSync(join(__dirname, "..", "app", "(en)", dir, "page.tsx")), dir).toBe(true);
    }
  });

  it("cada texto español tiene su equivalente inglés", () => {
    expect(keysOf(shellUi("en"))).toEqual(keysOf(shellUi("es")));
    expect(keysOf(logUi("en"))).toEqual(keysOf(logUi("es")));
    expect(Object.keys(TOOL_PAGES_EN)).toEqual(Object.keys(TOOL_PAGES));
    for (const id of Object.keys(TOOL_PAGES) as (keyof typeof TOOL_PAGES)[]) {
      expect(keysOf(TOOL_PAGES_EN[id]).length).toBe(keysOf(TOOL_PAGES[id]).length);
    }
  });

  it("los metadatos declaran canonical propio y alternates", () => {
    const m = routeMetadata("/transcriber/", "t", "d", [], "en");
    expect(m.alternates?.canonical).toBe("/transcriber/");
    expect(m.alternates?.languages).toEqual({ es: "/transcriptor/", en: "/transcriber/", "x-default": "/transcriptor/" });
  });
});
