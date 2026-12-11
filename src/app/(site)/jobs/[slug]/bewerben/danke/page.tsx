import type { Metadata } from "next";
import { ThanksView } from "@/components/jobs/ApplyView";

export const metadata: Metadata = { robots: { index: false } };

type Props = { searchParams: Promise<{ tel?: string; du?: string; test?: string }> };

export default async function ThanksPage({ searchParams }: Props) {
  return <ThanksView {...await searchParams} moreHref="/jobs" />;
}
