import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { notFound, permanentRedirect } from "next/navigation";
import { idFromSlug, jobPath, salaryText, type PublicJob } from "@/lib/jobs/format";
import { getPublicJob, similarJobs } from "@/lib/jobs/public";
import { googleOn } from "@/lib/feeds/settings";
import { siteUrl } from "@/lib/site";
import { boardBase, boardHasJob, currentBoard, jobHomeBase, type Board } from "@/lib/boards/load";
import { entryParam } from "@/lib/careers/profile";
import { refParam } from "@/lib/referrals/code";
import { JobView } from "@/components/jobs/JobView";

type Props = { params: Promise<{ slug: string }>; searchParams?: Promise<Record<string, string | string[] | undefined>> };

async function load(slug: string) {
  const id = idFromSlug(slug);
  if (!id) notFound();
  // Only active vacancies exist publicly; filled or closed ones are gone (404).
  const job = await getPublicJob(id).catch((e) => {
    console.error("job lookup failed", e);
    return null;
  });
  if (!job) notFound();
  // On a white-label board only its own jobs exist.
  const board = await currentBoard();
  if (board && !boardHasJob(board, job)) notFound();
  return { job, board };
}

/**
 * The one address Google should index: the board domain on a board, else the verified board that lists
 * the job, else recrewted. Structured data only where the page is canonical (no duplicate jobs at Google).
 */
async function canonicalBase(job: PublicJob, board: Board | null): Promise<{ base: string; here: boolean }> {
  if (board) {
    const own = boardBase(board);
    return { base: own ?? siteUrl(), here: Boolean(own) };
  }
  const home = await jobHomeBase(job);
  return { base: home ?? siteUrl(), here: !home };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { job, board } = await load((await params).slug);
  const { base } = await canonicalBase(job, board);
  const where = job.remote ? "Remote" : job.location;
  const salary = salaryText(job.salaryMin, job.salaryMax, job.salaryPeriod);
  const lead = job.briefing.tasks[0] ? ` ${job.briefing.tasks[0]}.` : "";
  const meta = pageMeta({
    title: `${job.title}${where ? ` in ${where}` : ""} – ${board?.name ?? "recrewted"}`,
    description: `${[job.employerName, where, salary].filter(Boolean).join(" · ")}.${lead} Bewerbung in zwei Minuten, ohne Anschreiben.`.slice(0, 300),
    path: jobPath(job),
  });
  const url = `${base}${jobPath(job)}`;
  return {
    ...meta,
    alternates: { canonical: url },
    openGraph: { ...meta.openGraph, url, siteName: board?.name ?? "recrewted" },
    ...(board?.preview ? { robots: { index: false } } : {}),
  };
}

export default async function JobPage({ params, searchParams }: Props) {
  const { slug } = await params;
  // Visitors from a customer's career page or widget keep that origin until they apply.
  const sp = await searchParams;
  const entry = entryParam(sp?.quelle);
  // Employee referral code (?ref=…) is handed on to the application as well.
  const ref = refParam(sp?.ref);
  const applyQuery = new URLSearchParams({ ...(entry ? { quelle: entry } : {}), ...(ref ? { ref } : {}) }).toString();
  const { job, board } = await load(slug);
  const canonical = jobPath(job);
  if (`/jobs/${slug}` !== canonical) permanentRedirect(canonical);
  const [similar, google, home] = await Promise.all([
    similarJobs(job, 3, board ? (j) => boardHasJob(board, j) : undefined).catch(() => [] as PublicJob[]),
    googleOn(job.organizationId).catch(() => true),
    canonicalBase(job, board),
  ]);

  const applyHref = `${canonical}/bewerben${applyQuery ? `?${applyQuery}` : ""}`;
  return <JobView job={job} similar={similar} jsonLd={{ posting: google && home.here, base: home.base }} applyHref={applyHref} ctx={{}} />;
}
