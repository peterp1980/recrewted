import Link from "next/link";
import { getMessages } from "@/i18n";
import { boardTheme } from "@/lib/boards/theme";
import { onColor } from "@/lib/careers/profile";
import type { CareerPage } from "@/lib/jobs/public";

/**
 * Frame of a job page, application and thank-you page reached from a customer's career page:
 * the customer's logo and colour instead of recrewted's, with the way back to the career page.
 */
export function CareerChrome({ page, children }: { page: CareerPage; children: React.ReactNode }) {
  const c = page.brandColor ?? "#0a7f8c";
  const logo = page.doc.logoUrl;
  const home = `/karriere/${page.slug}`;
  const jobsAnchor = page.doc.sections.find((s) => s.type === "jobs" && s.visible)?.id;
  return (
    <div style={{ ...boardTheme(c), "--c": c, "--c-fg": onColor(c) } as React.CSSProperties} className="min-h-screen bg-canvas text-ink">
      <header className="sticky top-0 z-40 px-3 pt-3">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full border border-neutral-200 bg-white/95 py-2 pr-2 pl-5 shadow-[0_10px_40px_-12px_rgb(7_11_20/0.35)] backdrop-blur-xl">
          <Link href={home} aria-label={`${page.name} – Karriere`} className="inline-flex min-w-0 items-center">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element -- customer logos come from the career page (any https host or our media bucket)
              <img src={logo} alt={page.name} className="h-9 w-auto max-w-[14rem] object-contain" />
            ) : (
              <span className="truncate font-display text-lg font-extrabold tracking-tight">{page.name}</span>
            )}
          </Link>
          <Link href={jobsAnchor ? `${home}#${jobsAnchor}` : home} className="shrink-0 rounded-full bg-[var(--c)] px-4 py-2 text-sm font-semibold text-[var(--c-fg)] transition hover:opacity-90">Alle Stellen</Link>
        </div>
      </header>
      <div id="inhalt" tabIndex={-1} className="outline-none">{children}</div>
      <footer className="mt-16 border-t border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-muted">
          <span>{page.website ? <a href={page.website} rel="noopener" className="underline">{page.name}</a> : page.name} · {getMessages().careers.poweredBy}</span>
          <nav aria-label="Rechtliches" className="flex gap-4">
            <Link href={`${home}/impressum`} className="hover:text-ink">Impressum</Link>
            <Link href="/datenschutz" className="hover:text-ink">Datenschutz</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
