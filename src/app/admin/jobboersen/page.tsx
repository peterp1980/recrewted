import Link from "next/link";
import { createBoard } from "@/app/board-actions";
import { BoardFields } from "@/components/BoardForm";
import { requireAccess } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { BOARD_MSG } from "@/lib/boards/messages";

export const metadata = { title: "Jobbörsen – recrewted" };

/** White-label job boards: own domain, name and colour, same platform behind it. */
export default async function BoardsPage({ searchParams }: { searchParams: Promise<{ jb?: string }> }) {
  const session = await requireAccess("/admin/jobboersen");
  const { jb } = await searchParams;
  const supabase = await createClient();
  const [{ data: boards }, { data: orgs }] = await Promise.all([
    supabase.from("job_boards").select("id, slug, name, domain, domain_verified_at, enabled, categories, organization_ids").order("created_at"),
    supabase.from("organizations").select("id, name").order("name"),
  ]);
  const msg = jb ? BOARD_MSG[jb] : null;
  return (
    <main className="flex max-w-4xl flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold">Jobbörsen (White Label)</h1>
        <p className="mt-2 text-ink/80">Eigene Jobbörsen unter fremder Marke und Domain, z. B. eine LuxJobs-Subdomain für Hotel- und Gastro-Jobs. Dahinter läuft recrewted: dieselben Vakanzen, Bewerbung in zwei Minuten, Vorqualifizierung, Shortlist und Kundenportal. Jede Bewerbung ist der Jobbörse zugeordnet.</p>
      </div>
      {msg && <p role="status" className={`rounded-lg p-3 text-sm ${msg[1] ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>{msg[0]}</p>}
      <ul className="flex flex-col gap-2">
        {(boards ?? []).map((b) => (
          <li key={b.id} className="card flex flex-wrap items-center justify-between gap-3">
            <div>
              <Link href={`/admin/jobboersen/${b.id}`} className="font-semibold underline">{b.name}</Link>
              <p className="text-sm text-muted">{b.domain ? `${b.domain} · ${b.domain_verified_at ? "Domain geprüft" : "Domain noch nicht verbunden"}` : "nur Vorschau"} · {b.enabled ? "aktiv" : "aus"}</p>
            </div>
            <a href={`/b/${b.slug}`} target="_blank" rel="noopener" className="btn-secondary py-1.5 text-sm">Vorschau öffnen</a>
          </li>
        ))}
        {!(boards ?? []).length && <li className="text-sm text-muted">Noch keine Jobbörse.</li>}
      </ul>
      {session.role === "admin" && (
        <form action={createBoard} className="card flex flex-col gap-4">
          <h2 className="text-lg font-semibold">Neue Jobbörse</h2>
          <BoardFields orgs={orgs ?? []} v={{ categories: ["hospitality"], enabled: true }} />
          <button className="btn-primary self-start py-2">Anlegen</button>
        </form>
      )}
    </main>
  );
}
