import { describe, expect, it } from "vitest";
import { sx } from "./sx";

describe("sx", () => {
  it("convierte CSS en línea a estilo de React", () => {
    expect(sx("display:block;-webkit-mask:url(/art/a.svg) center/contain no-repeat;--bg:#FFF;font-family:'JetBrains Mono',monospace;")).toEqual({
      display: "block",
      WebkitMask: "url(/art/a.svg) center/contain no-repeat",
      "--bg": "#FFF",
      fontFamily: "'JetBrains Mono',monospace",
    });
  });
});
