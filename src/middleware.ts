import { NextResponse, type NextRequest } from "next/server";
import { careerSlugForHost } from "@/lib/careers/host";
import { BOARD_HEADER, BOARD_PREVIEW_COOKIE, boardPathAllowed, boardSlugForHost, isBoardSlug } from "@/lib/boards/host";
import { updateSession } from "@/lib/supabase/middleware";
import { siteUrl } from "@/lib/site";

export async function middleware(request: NextRequest) {
  // Never trust a board header sent by the client.
  const headers = new Headers(request.headers);
  headers.delete(BOARD_HEADER);
  const path = request.nextUrl.pathname;

  // White-label job boards (0035) on their own domain, e.g. a LuxJobs subdomain.
  const board = await boardSlugForHost(request.headers.get("host"));
  if (board) {
    headers.set(BOARD_HEADER, board);
    if (path.startsWith("/admin") || path.startsWith("/portal") || path.startsWith("/login") || path.startsWith("/vorschau")) {
      return NextResponse.redirect(new URL(path, siteUrl()));
    }
    if (path === "/") {
      const url = request.nextUrl.clone();
      url.pathname = "/jobs";
      return NextResponse.rewrite(url, { request: { headers } });
    }
    if (!boardPathAllowed(path)) return NextResponse.redirect(new URL("/jobs", request.url));
    return updateSession(request, headers);
  }

  // Preview of a board on our own host: /b/<slug> starts it, /b/ende ends it.
  const preview = path.match(/^\/b\/([a-z0-9-]+)\/?$/);
  if (preview) {
    const res = NextResponse.redirect(new URL(preview[1] === "ende" ? "/" : "/jobs", request.url));
    if (preview[1] === "ende" || !isBoardSlug(preview[1])) res.cookies.delete(BOARD_PREVIEW_COOKIE);
    else res.cookies.set(BOARD_PREVIEW_COOKIE, preview[1], { path: "/", sameSite: "lax", maxAge: 60 * 60 * 8 });
    return res;
  }

  // Customer domains (e.g. karriere.hafermann-reisen.de): the start page is the customer's career page.
  // Job pages, the application form and tests keep their paths under that domain.
  const slug = await careerSlugForHost(request.headers.get("host"));
  if (slug) {
    if (path === "/") {
      const url = request.nextUrl.clone();
      url.pathname = `/karriere/${slug}`;
      return NextResponse.rewrite(url);
    }
    // The imprint on a customer domain is the customer's (if verified and given; the page decides).
    if (path === "/impressum") {
      const url = request.nextUrl.clone();
      url.pathname = `/karriere/${slug}/impressum`;
      return NextResponse.rewrite(url);
    }
    // Job pages and the application keep the customer's branding on its domain.
    const job = path.match(/^\/jobs\/([a-z0-9-]+)(\/bewerben(?:\/danke)?)?\/?$/);
    if (job) {
      const url = request.nextUrl.clone();
      url.pathname = `/karriere/${slug}/stellen/${job[1]}${job[2] ?? ""}`;
      return NextResponse.rewrite(url);
    }
    // Internal areas stay on recrewted's own domain.
    if (path.startsWith("/admin") || path.startsWith("/portal") || path.startsWith("/login") || path.startsWith("/vorschau")) {
      return NextResponse.redirect(new URL(path, siteUrl()));
    }
  }
  return updateSession(request, headers);
}

export const config = {
  // Skip static files and images.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
