import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CareerChrome } from "@/components/career/CareerChrome";
import { ThanksView } from "@/components/jobs/ApplyView";
import { getCareerPage } from "@/lib/jobs/public";

export const metadata: Metadata = { robots: { index: false } };

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ tel?: string; du?: string; test?: string }> };

/** Thank-you page after applying from a career page (the job may already be closed – the page only needs the company). */
export default async function CareerThanksPage({ params, searchParams }: Props) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const page = await getCareerPage(slug).catch(() => null);
  if (!page) notFound();
  return (
    <CareerChrome page={page}>
      <ThanksView {...sp} moreHref={`/karriere/${page.slug}`} moreLabel={`Weitere Stellen bei ${page.name}`} />
    </CareerChrome>
  );
}
