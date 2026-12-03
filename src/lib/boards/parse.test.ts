import { describe, expect, it } from "vitest";
import { parseBoard } from "./parse";

const form = (o: Record<string, string | string[]>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) for (const x of [v].flat()) f.append(k, x);
  return f;
};

describe("board form", () => {
  it("accepts a LuxJobs board", () => {
    const r = parseBoard(form({ slug: "luxjobs", name: "LuxJobs  Hotel", domain: "https://Hotel.LuxJobs.de/", brandColor: "#A81010", categories: ["hospitality", "bogus"], enabled: "on" }));
    expect(r).toMatchObject({ ok: true, value: { slug: "luxjobs", name: "LuxJobs Hotel", domain: "hotel.luxjobs.de", categories: ["hospitality"], enabled: true } });
  });
  it("needs categories or customers", () => {
    expect(parseBoard(form({ slug: "x1", name: "X" + "x" }))).toEqual({ ok: false, error: "empty" });
  });
  it("rejects our own domains and bad colours", () => {
    expect(parseBoard(form({ slug: "x1", name: "Xx", domain: "jobs.recrewted.de", categories: "hospitality" }))).toEqual({ ok: false, error: "domain" });
    expect(parseBoard(form({ slug: "x1", name: "Xx", brandColor: "red", categories: "hospitality" }))).toEqual({ ok: false, error: "color" });
  });
});
