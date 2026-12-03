import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { jobPath } from "@/lib/jobs/format";
import { allPublicJobs, careerSlugs } from "@/lib/jobs/public";
import { siteUrl } from "@/lib/site";
import { BOARD_HEADER } from "@/lib/boards/host";
import { boardBase, boardHasJob, getBoard, jobHomeBase } from "@/lib/boards/load";

// Rebuilt at most every 15 minutes, so filled vacancies drop out well within the 1-hour limit (F11).
export const revalidate = 900;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let jobs: Awaited<ReturnType<typeof allPublicJobs>> = [];
  let careers: string[] = [];
  try {
    [jobs, careers] = await Promise.all([allPublicJobs(), careerSlugs()]);
  } catch {
    // Without database access (e.g. local build) the sitemap lists static pages only.
  }

  // On a white-label board's domain: only its job list and its jobs.
  const slug = (await headers()).get(BOARD_HEADER);
  const board = slug ? await getBoard(slug) : null;
  const bb = board ? boardBase(board) : null;
  if (board && bb) {
    return [
      { url: `${bb}/jobs`, changeFrequency: "hourly", priority: 1 },
      ...jobs.filter((j) => boardHasJob(board, j)).map((j) => ({ url: `${bb}${jobPath(j)}`, lastModified: j.publishedAt, changeFrequency: "daily" as const, priority: 0.8 })),
    ];
  }

  const base = siteUrl();
  // Jobs whose canonical address is a board domain are listed in that board's sitemap, not here.
  const own = (await Promise.all(jobs.map(async (j) => ((await jobHomeBase(j)) ? null : j)))).filter((j) => j !== null);
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/jobs`, changeFrequency: "hourly", priority: 0.9 },
    ...["leistungen", "pakete", "cases", "kontakt", "barrierefreiheit"].map((p) => ({ url: `${base}/${p}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...careers.map((c) => ({ url: `${base}/karriere/${c}`, changeFrequency: "daily" as const, priority: 0.7 })),
    ...own.map((j) => ({ url: `${base}${jobPath(j)}`, lastModified: j.publishedAt, changeFrequency: "daily" as const, priority: 0.8 })),
  ];
}
