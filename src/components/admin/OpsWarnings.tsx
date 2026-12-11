import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { mailConfigured } from "@/lib/mail/send";
import { createAdminClient } from "@/lib/supabase/admin";

const STUCK_HOURS = 48;
const dateFmt = new Intl.DateTimeFormat("de-DE", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Berlin" });

/**
 * What would leave candidates without an answer: mails that do not go out, applications nobody has looked at.
 * Shown on the admin start page; renders nothing when all is well.
 */
export async function OpsWarnings() {
  const admin = createAdminClient();
  const since = new Date(Date.now() - STUCK_HOURS * 3_600_000).toISOString();
  const [failing, failingCount, stuck, stuckCount] = await Promise.all([
    admin.from("mail_outbox").select("template, last_error, created_at").is("sent_at", null).is("cancelled_at", null).not("last_error", "is", null).order("created_at", { ascending: false }).limit(1),
    admin.from("mail_outbox").select("id", { count: "exact", head: true }).is("sent_at", null).is("cancelled_at", null).not("last_error", "is", null),
    admin.from("applications").select("id, submitted_at, vacancy_id, vacancies(title, organizations(name))").eq("status", "screening").lt("submitted_at", since).order("submitted_at").limit(10),
    admin.from("applications").select("id", { count: "exact", head: true }).eq("status", "screening").lt("submitted_at", since),
  ]);
  const configured = mailConfigured();
  const mails = failingCount.count ?? 0;
  const waiting = stuckCount.count ?? 0;
  if (configured && mails === 0 && waiting === 0) return null;
  const last = failing.data?.[0];
  return (
    <section aria-labelledby="ops-h" className="flex flex-col gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
      <h2 id="ops-h" className="flex items-center gap-2 text-lg font-semibold"><AlertTriangle className="h-5 w-5" aria-hidden="true" />Achtung: Bewerber könnten ohne Antwort bleiben</h2>
      {!configured && <p>Der Mailversand ist nicht eingerichtet (Resend-Schlüssel oder Absender fehlt). Es geht keine E-Mail raus.</p>}
      {mails > 0 && (
        <div>
          <p><strong>{mails} {mails === 1 ? "E-Mail wartet" : "E-Mails warten"}</strong> auf den Versand, weil er fehlschlägt. Sie gehen automatisch raus, sobald das Problem behoben ist.</p>
          {last?.last_error && <p className="mt-1 text-sm">Letzter Fehler: <code className="break-all">{last.last_error.replace(/^Error:\s*/, "").slice(0, 160)}</code></p>}
          {/not verified|domain/i.test(last?.last_error ?? "") && <p className="mt-1 text-sm">Ursache: Die Absender-Domain ist bei Resend nicht bestätigt – die DNS-Einträge für mail.recrewted.de fehlen (docs/betrieb.md).</p>}
        </div>
      )}
      {waiting > 0 && (
        <div>
          <p><strong>{waiting} {waiting === 1 ? "Bewerbung ist" : "Bewerbungen sind"}</strong> seit mehr als zwei Tagen ungesichtet:</p>
          <ul className="mt-1 flex flex-col gap-1 text-sm">
            {(stuck.data ?? []).map((a) => {
              const v = a.vacancies as unknown as { title: string; organizations: { name: string } | null } | null;
              return (
                <li key={a.id}>
                  <Link href={`/admin/applications/${a.id}`} className="underline">{v?.title ?? "Stelle"}{v?.organizations?.name ? ` · ${v.organizations.name}` : ""}</Link> – eingegangen am {dateFmt.format(new Date(a.submitted_at))}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
