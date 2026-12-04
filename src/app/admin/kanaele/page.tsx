import { ExternalLink } from "lucide-react";
import { setChannelGlobal } from "@/app/channel-actions";
import { setFeatureSwitch } from "@/app/import-actions";
import { externalConfigured } from "@/lib/external/jobs";
import { indexingConfig } from "@/lib/google/indexing";
import { requireAccess } from "@/lib/auth/session";
import { CHANNELS } from "@/lib/feeds/channels";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/site";

type Props = { searchParams: Promise<{ ch?: string }> };
const MSG: Record<string, [string, boolean]> = {
  saved: ["Gespeichert. Feeds sind nach spätestens 15 Minuten aktuell; die Portale holen sie meist mehrmals täglich ab.", true],
  forbidden: ["Kanäle schalten nur Admins.", false],
  invalid: ["Unbekannter Kanal.", false],
};

/** F9: free job channels, switched for everyone; exceptions per customer on the customer page. */
export default async function ChannelsPage({ searchParams }: Props) {
  const session = await requireAccess("/admin/kanaele");
  const { ch } = await searchParams;
  const isAdmin = session.role === "admin";
  const supabase = await createClient();
  const since = new Date(Date.now() - 90 * 86_400_000).toISOString();
  const [{ data: settings }, { data: off }, { data: apps }, { data: switches }] = await Promise.all([
    supabase.from("job_channels").select("key, enabled, updated_at"),
    supabase.from("organization_channels").select("channel, organizations(name)").eq("enabled", false),
    // Applications per channel over 90 days ("in"): attribution written at apply time (F12).
    createAdminClient().from("application_attribution").select("channel, applications!inner(submitted_at)").gte("applications.submitted_at", since),
    supabase.from("feature_switches").select("key, enabled"),
  ]);
  const { data: idx } = await supabase.from("indexing_outbox").select("status, error, sent_at, created_at").gte("created_at", since).order("created_at", { ascending: false }).limit(500);
  const idxCount = (s: string) => (idx ?? []).filter((x) => x.status === s).length;
  const lastError = (idx ?? []).find((x) => x.status === "failed" || (x.status === "pending" && x.error))?.error ?? null;
  const publicSite = siteUrl().startsWith("https://") && !siteUrl().includes(".vercel.app");
  const google = indexingConfig() !== null;
  const sw = new Map((switches ?? []).map((s) => [s.key, s.enabled]));
  const partners = externalConfigured();
  const on = new Map((settings ?? []).map((s) => [s.key, s.enabled]));
  const count = new Map<string, number>();
  for (const a of apps ?? []) if (a.channel) count.set(a.channel, (count.get(a.channel) ?? 0) + 1);
  const msg = ch ? MSG[ch] : null;

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8">
      <div>
        <h1 className="text-3xl font-bold">Kanäle für Stellenanzeigen</h1>
        <p className="mt-2 max-w-3xl text-ink/80">Kostenlose Kanäle, auf denen aktive Vakanzen erscheinen. Raus geht es per Feed oder strukturierten Daten, rein kommen die Bewerbungen über unsere Bewerbungsseite – jedem Kanal zugeordnet. Hier gilt der Schalter für alle Kunden; Ausnahmen je Kunde stehen beim Unternehmen.</p>
      </div>
      {msg && <p role="status" className={`rounded-lg p-3 text-sm ${msg[1] ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>{msg[0]}</p>}
      <section aria-labelledby="g4j-h" className="card flex flex-col gap-3">
        <h2 id="g4j-h" className="text-xl font-semibold">Google for Jobs</h2>
        <ul className="flex flex-col gap-1 text-sm">
          <li>{"✓"} Stellendaten (JobPosting) auf jeder Stellenseite – Google liest sie beim Crawlen.</li>
          <li>{"✓"} Sitemap mit allen aktiven Stellen: <code>{siteUrl()}/sitemap.xml</code></li>
          <li>{publicSite ? "✓" : "○"} Öffentliche Adresse: <code>{siteUrl()}</code>{!publicSite && " – erst nach dem Umzug auf recrewted.de (NEXT_PUBLIC_SITE_URL) meldet recrewted Stellen aktiv an Google."}</li>
          <li>{google ? "✓" : "○"} Indexing API (Stellen sofort an Google melden): {google ? "eingerichtet" : "Zugang fehlt (GOOGLE_INDEXING_CLIENT_EMAIL, GOOGLE_INDEXING_PRIVATE_KEY)"}</li>
        </ul>
        <p className="text-sm text-muted">Letzte 90 Tage: {idxCount("sent")} gemeldet, {idxCount("pending")} wartend, {idxCount("failed")} fehlgeschlagen{lastError ? ` · zuletzt: ${lastError}` : ""}</p>
        <details className="text-sm">
          <summary className="cursor-pointer font-medium">Einrichtung (einmalig)</summary>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-ink/80">
            <li>Google Search Console: Domain recrewted.de hinzufügen und per DNS-Eintrag bestätigen; Sitemap einreichen.</li>
            <li>Google Cloud: Projekt anlegen, „Web Search Indexing API“ aktivieren, Dienstkonto anlegen und einen JSON-Schlüssel erzeugen.</li>
            <li>Search Console → Einstellungen → Nutzer und Berechtigungen: die E-Mail des Dienstkontos als <b>Inhaber</b> hinzufügen.</li>
            <li>Vercel: <code>GOOGLE_INDEXING_CLIENT_EMAIL</code> (client_email aus der JSON-Datei) und <code>GOOGLE_INDEXING_PRIVATE_KEY</code> (private_key, Typ „Sensitive“) eintragen.</li>
            <li>Mit dem Rich-Results-Test von Google eine Stellenseite prüfen.</li>
          </ol>
        </details>
      </section>
      <ul className="flex flex-col gap-3">
        <li className="card flex flex-col gap-1">
          <p className="font-semibold">recrewted-Jobbörse <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-xs text-emerald-900">immer an</span></p>
          <p className="text-sm text-muted">Grundlage für alle anderen Kanäle: dort liegt die Bewerbungsseite.</p>
        </li>
        {CHANNELS.map((c) => {
          const enabled = Boolean(on.get(c.key));
          const exceptions = (off ?? []).filter((o) => o.channel === c.key).map((o) => o.organizations?.name).filter(Boolean);
          return (
            <li key={c.key} id={c.key} className="card flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-semibold">
                  {c.name}
                  <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${!c.ready ? "bg-neutral-100 text-ink/70" : enabled ? "bg-emerald-50 text-emerald-900" : "bg-neutral-100 text-ink/70"}`}>{!c.ready ? "Anmeldung nötig" : enabled ? "an" : "aus"}</span>
                </p>
                {isAdmin && c.ready && (
                  <form action={setChannelGlobal} className="flex items-center gap-2">
                    <input type="hidden" name="channel" value={c.key} />
                    {!enabled && <input type="hidden" name="enabled" value="on" />}
                    <button className={enabled ? "btn-secondary py-1.5 text-sm" : "btn-primary py-1.5 text-sm"}>{enabled ? "Für alle ausschalten" : "Für alle einschalten"}</button>
                  </form>
                )}
              </div>
              <p className="text-sm text-ink/80">{c.setup}</p>
              {c.via === "feed" && <p className="text-sm">Feed: <code className="break-all">{siteUrl()}/feeds/{c.key}.xml</code></p>}
              <p className="flex flex-wrap gap-x-4 text-sm text-muted">
                <span>Bewerbungen (90 Tage): {count.get(c.key) ?? 0}</span>
                {exceptions.length > 0 && <span>Aus bei: {exceptions.join(", ")}</span>}
                {c.signup && <a href={c.signup} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline">Anmeldung <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /></a>}
              </p>
            </li>
          );
        })}
      </ul>
      <section id="import" aria-labelledby="import-h" className="flex scroll-mt-20 flex-col gap-3">
        <h2 id="import-h" className="text-2xl font-bold">Rein: Stellen importieren</h2>
        {[
          {
            key: "import_customer_jobs",
            title: "Stellen unserer Kunden aus deren Systemen",
            text: "Personio, Greenhouse, Lever, SmartRecruiters, Recruitee, Workable und Karriereseiten mit Google-for-Jobs-Daten. Quellen trägt der Admin beim Unternehmen ein; neue Stellen werden Entwürfe, nichts geht ohne Freigabe online.",
            extra: null,
          },
          {
            key: "external_jobs",
            title: "Partner-Stellen in der Jobbörse (Adzuna, Jooble)",
            text: "Zeigt unter unseren eigenen Treffern weitere Stellen der Partner, klar als extern markiert, mit Quellenangabe. Der Klick führt zum Partner – diese Bewerbungen laufen nicht durch unsere Vorqualifizierung. Nicht in Google for Jobs, Feeds oder Sitemap.",
            extra: `Zugang: Adzuna ${partners.adzuna ? "eingerichtet" : "fehlt (ADZUNA_APP_ID, ADZUNA_APP_KEY)"} · Jooble ${partners.jooble ? "eingerichtet" : "fehlt (JOOBLE_API_KEY)"}`,
          },
          {
            key: "external_jobs_ba",
            title: "Stellen aus der Jobbörse der Bundesagentur für Arbeit",
            text: "Zeigt passende BA-Stellen unter den eigenen Treffern: Titel, Arbeitgeber, Ort, Beruf und Datum mit Link zur Anzeige auf arbeitsagentur.de – keine Anzeigentexte, nichts wird gespeichert. Schriftliche Bestätigung der BA ist angefragt (docs/ba-anfrage.md); widerspricht die BA, hier ausschalten.",
            extra: "Je Jobbörse einstellbar (Berufsfelder, z. B. Hotellerie;Gastronomie;Speisenzubereitung).",
          },
        ].map((x) => {
          const enabled = Boolean(sw.get(x.key));
          return (
            <div key={x.key} className="card flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-semibold">{x.title} <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${enabled ? "bg-emerald-50 text-emerald-900" : "bg-neutral-100 text-ink/70"}`}>{enabled ? "an" : "aus"}</span></p>
                {isAdmin && (
                  <form action={setFeatureSwitch}>
                    <input type="hidden" name="key" value={x.key} />
                    {!enabled && <input type="hidden" name="enabled" value="on" />}
                    <button className={enabled ? "btn-secondary py-1.5 text-sm" : "btn-primary py-1.5 text-sm"}>{enabled ? "Ausschalten" : "Einschalten"}</button>
                  </form>
                )}
              </div>
              <p className="text-sm text-ink/80">{x.text}</p>
              {x.extra && <p className="text-sm text-muted">{x.extra}</p>}
            </div>
          );
        })}
      </section>
      <p className="text-sm text-muted">Kostenpflichtig und deshalb nicht hier: StepStone, XING, meinestadt.de und bezahlte Anzeigen auf Indeed oder LinkedIn. Die laufen als Managed-Kampagnen mit Budget.</p>
    </main>
  );
}
