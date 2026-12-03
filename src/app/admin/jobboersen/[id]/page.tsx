import Link from "next/link";
import { notFound } from "next/navigation";
import { updateBoard } from "@/app/board-actions";
import { BoardFields } from "@/components/BoardForm";
import { requireAccess } from "@/lib/auth/session";
import { dnsRecord } from "@/lib/careers/domain";
import { syncBoardDomain } from "@/lib/careers/verify-domain";
import { allPublicJobs } from "@/lib/jobs/public";
import { boardHasJob } from "@/lib/boards/load";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/vacancies/paths";
import { BOARD_MSG } from "@/lib/boards/messages";

export const metadata = { title: "Jobbörse bearbeiten – recrewted" };

export default async function BoardPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ jb?: string }> }) {
  const session = await requireAccess("/admin/jobboersen");
  const [{ id }, { jb }] = await Promise.all([params, searchParams]);
  if (!isUuid(id)) notFound();
  const supabase = await createClient();
  const [{ data: b }, { data: orgs }] = await Promise.all([
    supabase.from("job_boards").select("*").eq("id", id).maybeSingle(),
    supabase.from("organizations").select("id, name").order("name"),
  ]);
  if (!b) notFound();
  const reaches = b.domain ? await syncBoardDomain(b.id, b.domain) : false;
  const jobs = (await allPublicJobs().catch(() => [])).filter((j) => boardHasJob({ categories: b.categories, organizationIds: b.organization_ids }, j));
  const { count: apps } = await createAdminClient().from("application_attribution").select("application_id", { count: "exact", head: true }).eq("channel", `board-${b.slug}`);
  const msg = jb ? BOARD_MSG[jb] : null;
  const rec = b.domain ? dnsRecord(b.domain) : null;
  return (
    <main className="flex max-w-4xl flex-col gap-8">
      <div>
        <Link href="/admin/jobboersen" className="text-sm text-muted underline">← Jobbörsen</Link>
        <h1 className="mt-2 text-2xl font-semibold">{b.name}</h1>
        <p className="text-sm text-muted">{jobs.length} aktive Stellen · {apps ?? 0} Bewerbungen über diese Jobbörse</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <a href={`/b/${b.slug}`} target="_blank" rel="noopener" className="btn-secondary py-1.5 text-sm">Vorschau öffnen</a>
          {b.domain && reaches && <a href={`https://${b.domain}/jobs`} target="_blank" rel="noopener" className="btn-secondary py-1.5 text-sm">Live: {b.domain}</a>}
        </div>
      </div>
      {msg && <p role="status" className={`rounded-lg p-3 text-sm ${msg[1] ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>{msg[0]}</p>}

      {b.domain && rec && (
        <section aria-labelledby="dns-h" className="card flex flex-col gap-3">
          <h2 id="dns-h" className="text-lg font-semibold">Domain verbinden</h2>
          <p className={`rounded-lg p-3 text-sm ${reaches ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>
            {reaches ? `Verbunden und geprüft: https://${b.domain} erreicht recrewted.` : `Noch nicht verbunden: https://${b.domain} antwortet noch nicht von recrewted.`}
          </p>
          <p className="text-sm text-ink/80">Beim Domain-Anbieter von {b.domain.split(".").slice(-2).join(".")} diesen Eintrag anlegen:</p>
          <table className="w-full text-left text-sm"><tbody className="font-mono">
            <tr className="border-y border-neutral-200"><td className="py-2 pr-4">{rec.type}</td><td className="py-2 pr-4">{rec.name}</td><td className="py-2">{rec.value}</td></tr>
          </tbody></table>
          <p className="text-sm text-muted">Außerdem muss die Domain im Vercel-Projekt eingetragen sein (automatisch, sobald VERCEL_API_TOKEN gesetzt ist, sonst in Vercel unter Projekt → Domains von Hand). Das Zertifikat entsteht danach automatisch.</p>
        </section>
      )}

      <form action={updateBoard} className="card flex flex-col gap-4">
        <input type="hidden" name="boardId" value={b.id} />
        <h2 className="text-lg font-semibold">Einstellungen</h2>
        <fieldset disabled={session.role !== "admin"} className="contents">
          <BoardFields orgs={orgs ?? []} v={b} />
          <button className="btn-primary self-start py-2">Speichern</button>
        </fieldset>
      </form>

      <section aria-labelledby="jobs-h" className="card flex flex-col gap-2">
        <h2 id="jobs-h" className="text-lg font-semibold">Stellen auf dieser Jobbörse ({jobs.length})</h2>
        <ul className="text-sm">
          {jobs.slice(0, 50).map((j) => <li key={j.id}><Link href={`/admin/vacancies/${j.id}`} className="underline">{j.title}</Link> <span className="text-muted">· {j.employerName ?? "vertraulich"} · {j.location}</span></li>)}
          {!jobs.length && <li className="text-muted">Gerade keine aktive Stelle in den gewählten Berufsfeldern oder bei den gewählten Kunden.</li>}
        </ul>
      </section>
    </main>
  );
}
