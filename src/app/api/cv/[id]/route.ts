import { NextResponse, type NextRequest } from "next/server";
import { logRead } from "@/lib/audit";
import { getSession } from "@/lib/auth/session";
import { isStaff } from "@/lib/auth/roles";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/vacancies/paths";

export const dynamic = "force-dynamic";

/**
 * Opens a candidate's CV. The link on the page never expires: the short-lived storage link (60 s) is made
 * only on click. Access as on the application page: RLS decides which application the user sees; customers
 * only with visible identity (not during blind review). Every opening is logged.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session) return NextResponse.redirect(new URL("/login", request.url));
  if (!isUuid(id)) return new NextResponse("Nicht gefunden", { status: 404 });

  const supabase = await createClient();
  const { data: app } = await supabase.from("applications").select("id, candidate_id, cv_storage_path, candidates(id)").eq("id", id).maybeSingle();
  if (!app?.cv_storage_path || (!isStaff(session.role) && !app.candidates)) return new NextResponse("Kein Lebenslauf vorhanden", { status: 404 });

  const { data, error } = await createAdminClient().storage.from("cvs").createSignedUrl(app.cv_storage_path, 60);
  if (error || !data?.signedUrl) {
    console.error("cv link failed", error?.message);
    return new NextResponse("Der Lebenslauf kann gerade nicht geöffnet werden. Bitte später noch einmal versuchen.", { status: 502 });
  }
  await logRead(session.userId, "candidates", [app.candidate_id], "cv_open");
  const res = NextResponse.redirect(data.signedUrl);
  res.headers.set("Cache-Control", "no-store");
  return res;
}
