"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth/session";
import { audit } from "@/lib/audit";
import { parseBoard } from "@/lib/boards/parse";
import { addDomain, removeDomain } from "@/lib/careers/vercel";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/vacancies/paths";

// White-label job boards (0035). Admins only.

async function adminOnly(back: string) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect(`${back}?jb=forbidden`);
  return session;
}

export async function createBoard(form: FormData) {
  const session = await adminOnly("/admin/jobboersen");
  const parsed = parseBoard(form);
  if (!parsed.ok) redirect(`/admin/jobboersen?jb=${parsed.error}`);
  const { data, error } = await (await createClient()).from("job_boards").insert(parsed.value).select("id").single();
  if (error || !data) redirect(`/admin/jobboersen?jb=${error?.code === "23505" ? "taken" : "error"}`);
  if (parsed.value.domain) await addDomain(parsed.value.domain);
  await audit(session.userId, "board_created", "job_boards", data.id, { slug: parsed.value.slug, domain: parsed.value.domain });
  revalidatePath("/admin/jobboersen");
  redirect(`/admin/jobboersen/${data.id}?jb=created`);
}

export async function updateBoard(form: FormData) {
  const id = String(form.get("boardId") ?? "");
  const back = `/admin/jobboersen/${id}`;
  const session = await adminOnly(back);
  if (!isUuid(id)) redirect("/admin/jobboersen");
  const parsed = parseBoard(form);
  if (!parsed.ok) redirect(`${back}?jb=${parsed.error}`);
  const supabase = await createClient();
  const { data: before } = await supabase.from("job_boards").select("domain").eq("id", id).maybeSingle();
  const { error } = await supabase.from("job_boards").update(parsed.value).eq("id", id);
  if (error) redirect(`${back}?jb=${error.code === "23505" ? "taken" : "error"}`);
  const old = before?.domain ?? null;
  if (old !== parsed.value.domain) {
    if (old) await removeDomain(old);
    if (parsed.value.domain) await addDomain(parsed.value.domain);
  }
  await audit(session.userId, "board_updated", "job_boards", id, { slug: parsed.value.slug, domain: parsed.value.domain, enabled: parsed.value.enabled });
  revalidatePath(back);
  revalidatePath("/jobs");
  redirect(`${back}?jb=saved`);
}
