import Link from "next/link";
import { getMessages } from "@/i18n";
import type { Board } from "@/lib/boards/load";
import { ConsentSettingsLink } from "./ConsentAndTracking";

/** Name or logo of a white-label board; on dark surfaces the dark-background logo version if there is one. */
function BoardMark({ board, onDark = true }: { board: Board; onDark?: boolean }) {
  const src = onDark ? (board.ci.logoOnDark ?? (board.ci.lightHeader ? null : board.logoUrl)) : board.logoUrl;
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element -- board logos come from the admin (any https host or our media bucket)
    <img src={src} alt={board.name} className="h-10 w-auto max-w-[12rem] self-start object-contain" />
  ) : (
    <span className={`font-display text-xl font-extrabold tracking-tight ${onDark ? "text-white" : "text-ink"}`}>{board.name}</span>
  );
}

/** Header of a white-label job board: same floating bar as recrewted, with the board's name and colour. */
export function BoardHeader({ board }: { board: Board }) {
  return (
    <>
      {board.preview && (
        <p className="bg-amber-100 px-4 py-2 text-center text-sm text-amber-950">
          Vorschau der Jobbörse „{board.name}“ – so sieht sie unter ihrer eigenen Domain aus.{" "}
          <a href="/b/ende" className="font-semibold underline">Vorschau beenden</a>
        </p>
      )}
      <header className="sticky top-0 z-40 px-3 pt-3">
        {board.ci.lightHeader ? (
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full border border-neutral-200 bg-white/95 py-2 pr-2 pl-5 shadow-[0_10px_40px_-12px_rgb(7_11_20/0.35)] backdrop-blur-xl">
            <Link href="/jobs" aria-label={`${board.name} – alle Stellen`} className="inline-flex items-center"><BoardMark board={board} onDark={false} /></Link>
            <nav aria-label="Hauptnavigation" className="flex items-center gap-1 text-[15px] font-medium">
              <Link href="/jobs" className="rounded-full px-3.5 py-2 text-ink/80 transition hover:bg-neutral-100 hover:text-ink">Jobs</Link>
              <Link href="/profil" className="hidden rounded-full px-3.5 py-2 text-ink/80 transition hover:bg-neutral-100 hover:text-ink sm:inline-block">{getMessages().profile.footer}</Link>
              <Link href="/jobs" className="ml-1 rounded-full bg-brand-700 px-4 py-2 font-semibold text-white transition hover:bg-brand-800">Stellen ansehen</Link>
            </nav>
          </div>
        ) : (
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full border border-white/10 bg-night/85 py-2 pr-2 pl-5 shadow-[0_10px_40px_-12px_rgb(7_11_20/0.55)] backdrop-blur-xl">
            <Link href="/jobs" aria-label={`${board.name} – alle Stellen`} className="inline-flex items-center"><BoardMark board={board} /></Link>
            <nav aria-label="Hauptnavigation" className="flex items-center gap-1 text-[15px] font-medium">
              <Link href="/jobs" className="rounded-full px-3.5 py-2 text-white/80 transition hover:bg-white/10 hover:text-white">Jobs</Link>
              <Link href="/profil" className="hidden rounded-full px-3.5 py-2 text-white/80 transition hover:bg-white/10 hover:text-white sm:inline-block">{getMessages().profile.footer}</Link>
              <Link href="/jobs" className="ml-1 rounded-full bg-brand-500 px-4 py-2 font-semibold text-night transition hover:bg-brand-300">Stellen ansehen</Link>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}

export function BoardFooter({ board }: { board: Board }) {
  return (
    <footer className="night-surface relative mt-24 overflow-hidden bg-night text-white/75">
      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-[1.6fr_1fr_1fr]">
        <div className="flex flex-col gap-4">
          <BoardMark board={board} onDark={!board.ci.light} />
          {board.intro && <p className="max-w-xs text-sm leading-relaxed">{board.intro.length > 180 ? `${board.intro.slice(0, 177)}…` : board.intro}</p>}
        </div>
        <nav aria-label="Für Bewerber" className="flex flex-col gap-2.5 text-sm">
          <p className="mb-1 text-xs font-semibold tracking-widest text-white/60 uppercase">Für Bewerber</p>
          <Link href="/jobs" className="hover:text-white">Offene Stellen</Link>
          <Link href="/profil" className="hover:text-white">{getMessages().profile.footer}</Link>
        </nav>
        <nav aria-label="Rechtliches" className="flex flex-col gap-2.5 text-sm">
          <p className="mb-1 text-xs font-semibold tracking-widest text-white/60 uppercase">Rechtliches</p>
          <Link href="/impressum" className="hover:text-white">Impressum</Link>
          <Link href="/datenschutz" className="hover:text-white">Datenschutz</Link>
          <Link href="/barrierefreiheit" className="hover:text-white">Barrierefreiheit</Link>
          <span className="[&_button]:text-white/75 [&_button:hover]:text-white"><ConsentSettingsLink /></span>
        </nav>
      </div>
      <div className="relative border-t border-white/10">
        <div className="mx-auto max-w-6xl px-4 py-5 text-xs text-white/65">© {new Date().getFullYear()} {board.name}</div>
      </div>
    </footer>
  );
}
