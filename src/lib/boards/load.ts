import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import { BOARD_HEADER, BOARD_PREVIEW_COOKIE, isBoardSlug } from "./host";
import { parseCi, type BoardCi } from "./ci";
import { PARTNER_SOURCES, type PartnerSource } from "@/lib/external/jobs";

export type Board = {
  id: string;
  slug: string;
  name: string;
  domain: string | null;
  verified: boolean;
  brandColor: string | null;
  logoUrl: string | null;
  headline: string | null;
  intro: string | null;
  categories: string[];
  organizationIds: string[];
  imprint: string | null;
  imprintUrl: string | null;
  ci: BoardCi;
  partnerSources: PartnerSource[];
  partnerKeywords: string | null;
  partnerBaFields: string | null;
  /** Reached via /b/<slug> on recrewted's own host (no own domain yet). */
  preview: boolean;
};

export const getBoard = cache(async (slug: string): Promise<Omit<Board, "preview"> | null> => {
  if (!isBoardSlug(slug)) return null;
  const { data: b } = await createAdminClient()
    .from("job_boards")
    .select("id, slug, name, domain, domain_verified_at, enabled, brand_color, logo_url, headline, intro, categories, organization_ids, imprint, imprint_url, theme, partner_sources, partner_keywords, partner_ba_fields")
    .eq("slug", slug)
    .eq("enabled", true)
    .maybeSingle();
  if (!b) return null;
  return {
    id: b.id, slug: b.slug, name: b.name, domain: b.domain, verified: Boolean(b.domain && b.domain_verified_at),
    brandColor: b.brand_color, logoUrl: b.logo_url, headline: b.headline, intro: b.intro,
    categories: b.categories ?? [], organizationIds: b.organization_ids ?? [], imprint: b.imprint, imprintUrl: b.imprint_url, ci: parseCi(b.theme),
    partnerSources: (b.partner_sources ?? []).filter((s): s is PartnerSource => (PARTNER_SOURCES as string[]).includes(s)),
    partnerKeywords: b.partner_keywords, partnerBaFields: b.partner_ba_fields,
  };
});

/** The board of this request: its domain (set by the middleware) or the preview cookie on our own host. */
export const currentBoard = cache(async (): Promise<Board | null> => {
  const h = await headers();
  const fromDomain = h.get(BOARD_HEADER);
  if (fromDomain) {
    const b = await getBoard(fromDomain);
    return b ? { ...b, preview: false } : null;
  }
  const c = (await cookies()).get(BOARD_PREVIEW_COOKIE)?.value;
  if (!c) return null;
  const b = await getBoard(c);
  return b ? { ...b, preview: true } : null;
});

/** Does a job belong to the board? By job category or by customer. */
export function boardHasJob(b: Pick<Board, "categories" | "organizationIds">, job: { category: string | null; organizationId: string }): boolean {
  return (job.category !== null && b.categories.includes(job.category)) || b.organizationIds.includes(job.organizationId);
}

/** Base URL of a board for links and canonicals; the preview stays on our host. */
export function boardBase(b: Pick<Board, "domain" | "verified">): string | null {
  return b.domain && b.verified ? `https://${b.domain}` : null;
}

/** Boards with a verified own domain, for canonicals: a job's home is the first board that lists it. */
const liveBoards = cache(async () => {
  const { data } = await createAdminClient().from("job_boards").select("domain, domain_verified_at, categories, organization_ids").eq("enabled", true).not("domain", "is", null).not("domain_verified_at", "is", null).order("created_at");
  return (data ?? []).map((b) => ({ base: `https://${b.domain}`, categories: b.categories ?? [], organizationIds: b.organization_ids ?? [] }));
});

export async function jobHomeBase(job: { category: string | null; organizationId: string }): Promise<string | null> {
  return (await liveBoards().catch(() => [])).find((b) => boardHasJob(b, job))?.base ?? null;
}
