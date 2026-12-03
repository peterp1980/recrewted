import { isOwnHost } from "@/lib/careers/domain";

// Middleware helper: which white-label job board belongs to a host? RPC board_for_host (0035),
// cached per server instance like the career page lookup.

const TTL_MS = 5 * 60_000;
const cache = new Map<string, { slug: string | null; until: number }>();

export const BOARD_HEADER = "x-rc-board";
export const BOARD_PREVIEW_COOKIE = "rc_board_preview";

export async function boardSlugForHost(host: string | null): Promise<string | null> {
  if (!host) return null;
  const h = host.toLowerCase().replace(/:\d+$/, "");
  if (isOwnHost(h)) return null;
  const hit = cache.get(h);
  if (hit && hit.until > Date.now()) return hit.slug;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  let slug: string | null = null;
  try {
    const res = await fetch(`${url}/rest/v1/rpc/board_for_host`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ host: h }),
    });
    if (res.ok) slug = (await res.json()) as string | null;
  } catch {
    return null;
  }
  if (cache.size > 500) cache.clear();
  cache.set(h, { slug: typeof slug === "string" ? slug : null, until: Date.now() + TTL_MS });
  return typeof slug === "string" ? slug : null;
}

export const isBoardSlug = (v: string) => /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/.test(v);

/** Public pages that exist on a board; everything else of the recrewted marketing site goes to the job list. */
export function boardPathAllowed(path: string): boolean {
  return (
    path === "/jobs" || path.startsWith("/jobs/") || path === "/impressum" || path === "/datenschutz" || path === "/barrierefreiheit" ||
    path.startsWith("/profil") || path.startsWith("/termin/") || path.startsWith("/umfrage/") || path.startsWith("/test/") ||
    path.startsWith("/api/") || path.startsWith("/feeds/") || path.startsWith("/auth/") || path === "/robots.txt" || path === "/sitemap.xml" ||
    path === "/opengraph-image" || path.startsWith("/karriere/")
  );
}
