import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { BoardFooter, BoardHeader } from "@/components/BoardChrome";
import { getMessages } from "@/i18n";
import { ConsentAndTracking } from "@/components/ConsentAndTracking";
import { currentBoard } from "@/lib/boards/load";
import { boardTheme } from "@/lib/boards/theme";
import { ciVars } from "@/lib/boards/ci";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  // White-label job board (own domain or /b/<slug> preview): its name, colour and footer instead of recrewted's.
  const board = await currentBoard();
  const skip = <a href="#inhalt" className="sr-only z-50 rounded-lg bg-white px-4 py-2 font-semibold text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Zum Inhalt springen</a>;
  if (board) {
    return (
      <div className={`board${board.ci.square ? " square" : ""}`} style={{ ...boardTheme(board.brandColor), ...ciVars(board.ci) } as React.CSSProperties}>
        {skip}
        <BoardHeader board={board} />
        <div id="inhalt" tabIndex={-1} className="outline-none">{children}</div>
        <BoardFooter board={board} />
        <ConsentAndTracking />
      </div>
    );
  }
  return (
    <>
      {skip}
      <SiteHeader />
      <div id="inhalt" tabIndex={-1} className="outline-none">{children}</div>
      <SiteFooter note={getMessages().jobs.geoNote} />
      <ConsentAndTracking />
    </>
  );
}
