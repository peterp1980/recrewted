import { CATEGORIES } from "@/lib/briefing/schema";
import { normalizeDomain } from "@/lib/careers/domain";
import { ciFromForm, type BoardCi } from "./ci";

// Admin form of a white-label board.

export type BoardInput = {
  slug: string; name: string; domain: string | null; enabled: boolean; brand_color: string | null; logo_url: string | null;
  headline: string | null; intro: string | null; categories: string[]; organization_ids: string[]; imprint: string | null; imprint_url: string | null;
  theme: BoardCi;
  partner_sources: string[]; partner_keywords: string | null; partner_ba_fields: string | null;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function parseBoard(form: FormData): { ok: true; value: BoardInput } | { ok: false; error: string } {
  const s = (k: string) => String(form.get(k) ?? "").trim();
  const slug = s("slug").toLowerCase();
  const name = s("name").replace(/\s+/g, " ");
  const rawDomain = s("domain");
  const domain = rawDomain ? normalizeDomain(rawDomain) : null;
  const color = s("brandColor");
  let logo = s("logoUrl");
  const imprint = s("imprint").replace(/\r\n/g, "\n");
  let imprintUrl = s("imprintUrl");
  if (imprintUrl && !/^https?:\/\//i.test(imprintUrl)) imprintUrl = `https://${imprintUrl}`;
  if (logo && !/^(https:\/\/|\/)/.test(logo)) logo = `https://${logo.replace(/^http:\/\//, "")}`;
  if (!/^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/.test(slug)) return { ok: false, error: "slug" };
  if (name.length < 2 || name.length > 80) return { ok: false, error: "name" };
  if (rawDomain && !domain) return { ok: false, error: "domain" };
  if (color && !/^#[0-9a-fA-F]{6}$/.test(color)) return { ok: false, error: "color" };
  if (logo && !/^(https:\/\/|\/)[^\s]{1,400}$/.test(logo)) return { ok: false, error: "logo" };
  if (imprint && (imprint.length < 30 || imprint.length > 5000)) return { ok: false, error: "imprint" };
  if (imprintUrl && !/^https:\/\/[^\s/]+\.[^\s]+$/.test(imprintUrl)) return { ok: false, error: "imprint" };
  const categories = form.getAll("categories").map(String).filter((c) => (CATEGORIES as readonly string[]).includes(c));
  const organization_ids = form.getAll("organizationIds").map(String).filter((o) => UUID.test(o));
  if (!categories.length && !organization_ids.length) return { ok: false, error: "empty" };
  return {
    ok: true,
    value: {
      slug, name, domain, enabled: form.get("enabled") === "on", brand_color: color || null, logo_url: logo || null,
      headline: s("headline").slice(0, 150) || null, intro: s("intro").slice(0, 600) || null, categories, organization_ids,
      imprint: imprint || null, imprint_url: imprintUrl || null, theme: ciFromForm(form),
      partner_sources: form.getAll("partnerSources").map(String).filter((x) => ["adzuna", "jooble", "ba"].includes(x)),
      partner_keywords: s("partnerKeywords").slice(0, 120) || null,
      partner_ba_fields: s("partnerBaFields").replace(/\s*;\s*/g, ";").slice(0, 200) || null,
    },
  };
}
