import { describe, expect, it } from "vitest";
import type { PublicJob } from "@/lib/jobs/format";
import { jobCards } from "./cards";

const job = { id: "61e86dcd-59b1-403f-86e2-ca5748bf47d8", title: "Reiseleiter/in (m/w/d)", location: "Witten", remote: false, employmentType: "freelance", salaryMin: null, salaryMax: null, salaryPeriod: "year" } as unknown as PublicJob;

describe("career job cards", () => {
  it("link into the customer's branding when the career page is known", () => {
    expect(jobCards([job], "", "hafermann")[0].href).toBe("/karriere/hafermann/stellen/reiseleiter-in-witten--61e86dcd-59b1-403f-86e2-ca5748bf47d8");
  });
  it("link to the job board with the entry point otherwise (widget, embeds)", () => {
    expect(jobCards([job])[0].href).toBe("/jobs/reiseleiter-in-witten--61e86dcd-59b1-403f-86e2-ca5748bf47d8?quelle=karriereseite");
  });
});
