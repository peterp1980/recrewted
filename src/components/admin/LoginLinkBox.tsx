"use client";

import { useActionState, useState } from "react";
import { makeLoginLink, type LinkState } from "@/app/admin/users/actions";

/** Creates a one-time login link and shows it for copying – for people whose e-mails do not arrive. */
export function LoginLinkBox({ userId }: { userId: string }) {
  const [state, action, pending] = useActionState<LinkState, FormData>(makeLoginLink, {});
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <form action={action}>
        <input type="hidden" name="userId" value={userId} />
        <button className="btn-secondary py-2" disabled={pending}>{pending ? "Wird erzeugt …" : "Anmeldelink erzeugen (zum Weitergeben)"}</button>
      </form>
      {state.error && <p role="alert" className="text-sm text-accent-700">Der Link konnte nicht erzeugt werden.</p>}
      {state.link && (
        <div className="flex flex-col gap-2 rounded-xl border border-neutral-200 bg-canvas p-3 text-sm">
          <label htmlFor="login-link" className="font-medium">Einmaliger Anmeldelink für {state.email}</label>
          <div className="flex gap-2">
            <input id="login-link" readOnly value={state.link} onFocus={(e) => e.currentTarget.select()} className="min-w-0 flex-1 rounded-lg border border-neutral-300 bg-white px-3 py-2 font-mono text-xs" />
            <button type="button" className="btn-primary py-2" onClick={() => navigator.clipboard.writeText(state.link!).then(() => setCopied(true))}>{copied ? "Kopiert" : "Kopieren"}</button>
          </div>
          <p className="text-muted">Gilt einmal und nur kurze Zeit. Nur direkt an die Person schicken – wer den Link hat, ist als sie angemeldet.</p>
        </div>
      )}
    </div>
  );
}
