import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { CareerChrome } from "@/components/career/CareerChrome";
import { JobView, jobHref } from "@/components/jobs/JobView";
import { careerJob } from "@/lib/careers/job-context";
import { jobPath, salaryText, type PublicJob } from "@/lib/jobs/format";
import { similarJobs } from "@/lib/jobs/public";
import { refParam } from "@/lib/referrals/code";
import { siteUrl } from "@/lib/site";

type Props = { params: Promise<{ slug: string; job: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export const revalidate = 300;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, job: jobSlug } = await params;
  const { page, job } = await careerJob(slug, jobSlug);
  const where = job.remote ? "Remote" : job.location;
  return {
    title: `${job.title}${where ? ` in ${where}` : ""} – ${page.name}`,
    description: `${[page.name, where, salaryText(job.salaryMin, job.salaryMax, job.salaryPeriod)].filter(Boolean).join(" · ")}. Bewerbung in zwei Minuten, ohne Anschreiben.`.slice(0, 300),
    // One address for Google: the job board's page (structured data lives there).
    alternates: { canonical: `${siteUrl()}${jobPath(job)}` },
  };
}

/** Job page inside the customer's career page: same content, the customer's branding. */
export default async function CareerJobPage({ params, searchParams }: Props) {
  const [{ slug, job: jobSlug }, sp] = await Promise.all([params, searchParams]);
  const { page, job } = await careerJob(slug, jobSlug);
  const hero = page.doc.sections.find((s) => s.type === "hero" && s.visible)?.data as { imageUrl?: string | null } | undefined;
  const ctx = { career: { slug: page.slug, name: page.name, image: hero?.imageUrl ?? null } };
  const own = jobHref(job, ctx);
  if (`/karriere/${slug}/stellen/${jobSlug}` !== own) permanentRedirect(own);
  const similar = await similarJobs(job, 3, (j: PublicJob) => j.organizationId === job.organizationId).catch(() => [] as PublicJob[]);
  const ref = refParam(sp.ref);
  return (
    <CareerChrome page={page}>
      <JobView job={job} similar={similar} jsonLd={{ posting: false, base: siteUrl() }} applyHref={`${own}/bewerben${ref ? `?ref=${ref}` : ""}`} ctx={ctx} />
    </CareerChrome>
  );
}
