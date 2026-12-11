import "server-only";
import { notFound } from "next/navigation";
import { idFromSlug } from "@/lib/jobs/format";
import { getCareerPage, getPublicJob } from "@/lib/jobs/public";

/** A job inside a customer's career page: both must exist, and the job must be that customer's. */
export async function careerJob(slug: string, jobSlug: string) {
  const id = idFromSlug(jobSlug);
  if (!id) notFound();
  const [page, job] = await Promise.all([getCareerPage(slug).catch(() => null), getPublicJob(id).catch(() => null)]);
  if (!page || !job || job.organizationId !== page.organizationId) notFound();
  return { page, job };
}
