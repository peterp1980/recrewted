import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { siteUrl } from "@/lib/site";
import { BOARD_HEADER } from "@/lib/boards/host";
import { boardBase, getBoard } from "@/lib/boards/load";

// Everything public may be crawled, including by AI search (GEO). Personal links (appointments,
// survey, applicant profile), internal areas and embeds stay out.
const PRIVATE = ["/admin", "/portal", "/login", "/auth", "/api/", "/vorschau", "/widget/", "/termin/", "/umfrage/", "/profil/", "/test/"];

export default async function robots(): Promise<MetadataRoute.Robots> {
  // A white-label board's domain points to its own sitemap.
  const slug = (await headers()).get(BOARD_HEADER);
  const board = slug ? await getBoard(slug) : null;
  const base = (board && boardBase(board)) || siteUrl();
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      { userAgent: ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Google-Extended", "Applebot-Extended"], allow: "/", disallow: PRIVATE },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
