import { describe, expect, it } from "vitest";
import { boardTheme, contrast } from "./theme";

describe("board theme", () => {
  it.each(["#A81010", "#073070", "#ffcc00", "#1dc0d1", "#000000", "#ffffff"])("keeps AA contrast for %s", (c) => {
    const t = boardTheme(c);
    expect(contrast(t["--color-brand-700"], "#ffffff")).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t["--color-brand-800"], "#ffffff")).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t["--color-brand-500"], "#070b14")).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t["--color-brand-300"], "#070b14")).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t["--color-accent-700"], "#ffffff")).toBeGreaterThanOrEqual(4.5);
  });
  it("keeps LuxJobs red as the button colour", () => {
    expect(boardTheme("#A81010")["--color-brand-700"]).toBe("#a81010");
  });
  it("ignores invalid colours", () => expect(boardTheme("red")).toEqual({}));
});
