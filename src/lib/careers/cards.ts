import { getMessages } from "@/i18n";
import { jobPath, salaryText, type PublicJob } from "@/lib/jobs/format";
import type { JobCard } from "@/components/career/CareerSections";

/**
 * Job cards for the career page. With the career page's slug the links stay in the customer's branding
 * (/karriere/<slug>/stellen/…, counted as "career page" there); without, they go to the job board with the entry point.
 */
export function jobCards(jobs: PublicJob[], linkSuffix = "?quelle=karriereseite", careerSlug?: string): JobCard[] {
  const types = getMessages().briefing.options.employmentType;
  return jobs.map((j) => ({
    id: j.id,
    title: j.title,
    href: careerSlug ? `/karriere/${careerSlug}/stellen/${jobPath(j).slice("/jobs/".length)}${linkSuffix}` : `${jobPath(j)}${linkSuffix}`,
    location: j.remote ? getMessages().jobs.remote : j.location,
    type: j.employmentType ? types[j.employmentType] : null,
    salary: salaryText(j.salaryMin, j.salaryMax, j.salaryPeriod),
  }));
}
