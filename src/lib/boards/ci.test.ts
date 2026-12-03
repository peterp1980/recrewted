import { describe, expect, it } from "vitest";
import { ciClasses, ciVars, parseCi } from "./ci";
import { contrast } from "./theme";

describe("board CI", () => {
  it("reads only known values", () => {
    expect(parseCi({ headingFont: "playfair", bodyFont: "comic", square: true, night: "navy", logoOnDark: "javascript:x" })).toEqual({
      headingFont: "playfair", bodyFont: "default", accentFont: "none", caps: false, light: false, canvas: null, ink: null,
      square: true, night: null, lightHeader: false, logoOnDark: null,
    });
  });
  it("turns the LuxJobs CI into CSS variables", () => {
    const v = ciVars(parseCi({ headingFont: "playfair", bodyFont: "lato", square: true, night: "#101727" }));
    expect(v["--font-display"]).toContain("Playfair Display");
    expect(v["--font-sans"]).toContain("Lato");
    expect(v["--color-night"]).toBe("#101727");
    expect(v["--radius-3xl"]).toBe("0px");
  });
  it("supports the light LuxJobs look (luxjobs.de, 12/2026)", () => {
    const ci = parseCi({ headingFont: "jost", bodyFont: "dmsans", accentFont: "prata", caps: true, light: true, canvas: "#fdfcfa", ink: "#231c18", night: "#231c18" });
    const v = ciVars(ci);
    expect(v["--font-display"]).toContain("Jost");
    expect(v["--font-sans"]).toContain("DM Sans");
    expect(v["--font-accent"]).toContain("Prata");
    expect(v["--color-canvas"]).toBe("#fdfcfa");
    expect(contrast(v["--color-muted"], "#fdfcfa")).toBeGreaterThanOrEqual(4.5);
    expect(contrast(v["--color-muted"], "#ffffff")).toBeGreaterThanOrEqual(4.5);
    expect(ciClasses(ci)).toBe("board caps light");
  });
  it("ignores colours that are not hex", () => expect(parseCi({ canvas: "red;x", ink: "url(x)" })).toMatchObject({ canvas: null, ink: null }));
  it("changes nothing by default", () => expect(ciVars(parseCi({}))).toEqual({}));
});
