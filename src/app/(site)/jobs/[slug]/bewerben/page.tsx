import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { idFromSlug, jobPath } from "@/lib/jobs/format";
import { getPublicJob } from "@/lib/jobs/public";
import { questionsForVacancy } from "@/lib/screening/load";
import { ApplyView } from "@/components/jobs/ApplyView";
import { entryParam } from "@/lib/careers/profile";
import { refParam } from "@/lib/referrals/code";
import { boardHasJob, currentBoard } from "@/lib/boards/load";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export const metadata: Metadata = { robots: { index: false } };

const UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content"] as const;

export default async function ApplyPage({ params, searchParams }: Props) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const id = idFromSlug(slug);
  if (!id) notFound();
  const job = await getPublicJob(id).catch(() => null);
  if (!job) notFound();
  // White-label board: only its own jobs; the application is attributed to the board.
  const board = await currentBoard();
  if (board && !boardHasJob(board, job)) notFound();
  const questions = await questionsForVacancy(id);
  const utm: Record<string, string> = Object.fromEntries(UTM.flatMap((k) => (typeof sp[k] === "string" ? [[k, (sp[k] as string).slice(0, 100)]] : [])));
  const entry = entryParam(sp.quelle);
  if (entry) utm.quelle = entry;
  const ref = refParam(sp.ref);
  if (ref) utm.ref = ref;
  if (board && !utm.utm_source) {
    utm.utm_source = `board-${board.slug}`;
    utm.utm_medium = "white_label";
  }

  return <ApplyView job={job} slug={slug} questions={questions} utm={utm} backHref={jobPath(job)} />;
}
