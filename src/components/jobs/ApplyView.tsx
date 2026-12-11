import Link from "next/link";
import { ArrowLeft, Clock } from "lucide-react";
import { applyMessages, getMessages } from "@/i18n";
import type { PublicJob } from "@/lib/jobs/format";
import type { ScreeningQuestion } from "@/lib/screening/rules";
import { ApplyForm } from "@/app/(site)/jobs/[slug]/bewerben/ApplyForm";

/** The application page body, shared by the job board and the career pages. */
export function ApplyView({ job, slug, questions, utm, backHref, career }: {
  job: PublicJob; slug: string; questions: ScreeningQuestion[]; utm: Record<string, string>; backHref: string;
  /** Career page slug: after sending, the thank-you page stays in the customer's branding. */
  career?: string;
}) {
  const t = applyMessages(job.tone);
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-5 px-4 py-10">
      <Link href={backHref} className="inline-flex items-center gap-1.5 self-start text-sm text-ink/70 hover:text-ink"><ArrowLeft className="h-4 w-4" aria-hidden="true" />{job.title}</Link>
      <div className="flex flex-col gap-2">
        <p className="inline-flex items-center gap-2 self-start rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-800"><Clock className="h-4 w-4" aria-hidden="true" />Dauert etwa zwei Minuten</p>
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{t.title(job.title)}</h1>
        <p className="text-ink/70">{t.lead}</p>
      </div>
      <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-7">
        <ApplyForm slug={slug} questions={questions} utm={utm} tone={job.tone} career={career} />
      </div>
    </main>
  );
}

/** Thank-you page body, shared by the job board and the career pages. */
export function ThanksView({ tel, du, test, moreHref, moreLabel }: { tel?: string; du?: string; test?: string; moreHref: string; moreLabel?: string }) {
  const a = getMessages().assessment;
  const token = test && /^[A-Za-z0-9_-]{40,60}$/.test(test) ? test : null;
  const t = applyMessages(du ? "du" : "sie");
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-12">
      <h1 className="text-2xl font-semibold">{t.thanksTitle}</h1>
      <p className="text-ink/80">{tel ? t.thanksPhone : t.thanksMail}</p>
      {token && (
        <div className="card flex flex-col items-start gap-3 border-brand-300">
          <p className="font-medium">{a.afterApply[du ? "du" : "sie"]}</p>
          <Link href={`/test/${token}`} className="btn-primary">{a.afterApplyCta}</Link>
        </div>
      )}
      <Link href={moreHref} className="self-start underline">{moreLabel ?? t.moreJobs}</Link>
    </main>
  );
}
