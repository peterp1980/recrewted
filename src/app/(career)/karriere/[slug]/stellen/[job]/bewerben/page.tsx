import type { Metadata } from "next";
import { CareerChrome } from "@/components/career/CareerChrome";
import { ApplyView } from "@/components/jobs/ApplyView";
import { jobHref } from "@/components/jobs/JobView";
import { careerJob } from "@/lib/careers/job-context";
import { jobPath } from "@/lib/jobs/format";
import { questionsForVacancy } from "@/lib/screening/load";
import { refParam } from "@/lib/referrals/code";

type Props = { params: Promise<{ slug: string; job: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export const metadata: Metadata = { robots: { index: false } };

const UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content"] as const;

/** Application inside the customer's career page; counted as "career page" (entry point). */
export default async function CareerApplyPage({ params, searchParams }: Props) {
  const [{ slug, job: jobSlug }, sp] = await Promise.all([params, searchParams]);
  const { page, job } = await careerJob(slug, jobSlug);
  const questions = await questionsForVacancy(job.id);
  const utm: Record<string, string> = Object.fromEntries(UTM.flatMap((k) => (typeof sp[k] === "string" ? [[k, (sp[k] as string).slice(0, 100)]] : [])));
  utm.quelle = "karriereseite";
  const ref = refParam(sp.ref);
  if (ref) utm.ref = ref;
  return (
    <CareerChrome page={page}>
      <ApplyView job={job} slug={jobPath(job).slice("/jobs/".length)} questions={questions} utm={utm} backHref={jobHref(job, { career: { slug: page.slug, name: page.name } })} career={page.slug} />
    </CareerChrome>
  );
}
