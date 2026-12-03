import { describe, expect, it } from "vitest";
import { ciVars, parseCi } from "./ci";

describe("board CI", () => {
  it("reads only known values", () => {
    expect(parseCi({ headingFont: "playfair", bodyFont: "comic", square: true, night: "navy", logoOnDark: "javascript:x" })).toEqual({
      headingFont: "playfair", bodyFont: "default", square: true, night: null, lightHeader: false, logoOnDark: null,
    });
  });
  it("turns the LuxJobs CI into CSS variables", () => {
    const v = ciVars(parseCi({ headingFont: "playfair", bodyFont: "lato", square: true, night: "#101727" }));
    expect(v["--font-display"]).toContain("Playfair Display");
    expect(v["--font-sans"]).toContain("Lato");
    expect(v["--color-night"]).toBe("#101727");
    expect(v["--radius-3xl"]).toBe("0px");
  });
  it("changes nothing by default", () => expect(ciVars(parseCi({}))).toEqual({}));
});
