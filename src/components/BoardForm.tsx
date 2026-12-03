import { getMessages } from "@/i18n";
import { CATEGORIES } from "@/lib/briefing/schema";

const field = "rounded-lg border border-neutral-300 px-3 py-2";
type Values = {
  slug?: string; name?: string; domain?: string | null; enabled?: boolean; brand_color?: string | null; logo_url?: string | null;
  headline?: string | null; intro?: string | null; categories?: string[]; organization_ids?: string[]; imprint?: string | null; imprint_url?: string | null;
};

/** Fields of a white-label board (create and edit). */
export function BoardFields({ v = {}, orgs }: { v?: Values; orgs: { id: string; name: string }[] }) {
  const cats = getMessages().briefing.options.category as Record<string, string>;
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="grid gap-1"><span className="text-sm font-medium">Name der Marke</span><input name="name" required defaultValue={v.name ?? ""} placeholder="LuxJobs Hotel & Gastro" className={field} /></label>
        <label className="grid gap-1"><span className="text-sm font-medium">Kurzname</span><input name="slug" required defaultValue={v.slug ?? ""} placeholder="luxjobs" pattern="[a-z0-9](?:[a-z0-9\-]{0,38}[a-z0-9])?" className={field} /></label>
        <label className="grid gap-1"><span className="text-sm font-medium">Markenfarbe</span><input name="brandColor" defaultValue={v.brand_color ?? ""} placeholder="#A81010" className={field} /></label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1"><span className="text-sm font-medium">Domain (Subdomain)</span><span className="text-xs text-muted">z. B. hotel.luxjobs.de – leer lassen, solange es nur die Vorschau gibt</span><input name="domain" defaultValue={v.domain ?? ""} placeholder="hotel.luxjobs.de" inputMode="url" autoCapitalize="none" spellCheck={false} className={field} /></label>
        <label className="grid gap-1"><span className="text-sm font-medium">Logo (https-Adresse oder /pfad)</span><span className="text-xs text-muted">ohne Logo erscheint der Name als Schriftzug</span><input name="logoUrl" defaultValue={v.logo_url ?? ""} className={field} /></label>
      </div>
      <label className="grid gap-1"><span className="text-sm font-medium">Überschrift der Jobbörse</span><input name="headline" maxLength={150} defaultValue={v.headline ?? ""} placeholder="Jobs in Hotellerie und Gastronomie" className={field} /></label>
      <label className="grid gap-1"><span className="text-sm font-medium">Einleitung</span><textarea name="intro" rows={3} maxLength={600} defaultValue={v.intro ?? ""} className={field} /></label>
      <fieldset className="grid gap-2 rounded-xl border border-neutral-200 p-3">
        <legend className="px-1 text-sm font-medium">Welche Stellen erscheinen?</legend>
        <p className="text-xs text-muted">Alle aktiven Stellen der gewählten Berufsfelder – und zusätzlich alle Stellen der gewählten Kunden (für spezialisierte Jobs außerhalb dieser Berufsfelder).</p>
        <div className="grid gap-1 sm:grid-cols-3">
          {CATEGORIES.map((c) => <label key={c} className="flex items-center gap-2 text-sm"><input type="checkbox" name="categories" value={c} defaultChecked={v.categories?.includes(c)} className="h-4 w-4" />{cats[c]}</label>)}
        </div>
        <label className="grid gap-1"><span className="text-sm font-medium">Zusätzlich alle Stellen dieser Kunden</span>
          <select name="organizationIds" multiple size={Math.min(6, Math.max(3, orgs.length))} defaultValue={v.organization_ids ?? []} className={field}>
            {orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
          <span className="text-xs text-muted">Mehrfachauswahl mit Strg/Cmd.</span>
        </label>
      </fieldset>
      <fieldset className="grid gap-2 rounded-xl border border-neutral-200 p-3">
        <legend className="px-1 text-sm font-medium">Impressum der Marke</legend>
        <p className="text-xs text-muted">Erscheint auf der eigenen Domain, sobald sie geprüft ist. Bis dahin gilt das Impressum der projx GmbH.</p>
        <textarea name="imprint" rows={5} maxLength={5000} defaultValue={v.imprint ?? ""} className={field} />
        <input name="imprintUrl" defaultValue={v.imprint_url ?? ""} placeholder="oder Link: https://www.luxjobs.de/impressum" className={field} />
      </fieldset>
      <label className="flex items-center gap-2 font-medium"><input type="checkbox" name="enabled" defaultChecked={v.enabled ?? true} className="h-4 w-4" /> Jobbörse ist aktiv</label>
    </div>
  );
}
