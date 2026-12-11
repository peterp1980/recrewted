import { getMessages } from "@/i18n";
import { toRatingMap, toRule, type QuestionKind } from "@/lib/screening/rules";
import { createClient } from "@/lib/supabase/server";
import { addQuestion, moveQuestion, removeQuestion, updateQuestion } from "@/app/vacancy-actions";
import { Notice } from "./Notice";

const input = "w-full rounded-lg border border-neutral-300 px-3 py-2";

/** Staff editor for knockout questions (F3). */
export async function QuestionEditor({ vacancyId, status }: { vacancyId: string; status?: string }) {
  const t = getMessages().questions;
  const supabase = await createClient();
  const [{ data: questions }, { data: criteria }] = await Promise.all([
    supabase.from("screening_questions").select("id, question, kind, options, knockout_rule, required, criterion_id, rating_map").eq("vacancy_id", vacancyId).order("position"),
    supabase.from("scorecard_criteria").select("id, name").eq("vacancy_id", vacancyId).order("position"),
  ]);
  const criterionName = new Map((criteria ?? []).map((c) => [c.id, c.name]));
  const mapText = (raw: unknown) => Object.entries(toRatingMap(raw) ?? {}).map(([k, v]) => `${k === "yes" ? "Ja" : k === "no" ? "Nein" : k} → ${v}`).join(", ");

  const ruleText = (kind: QuestionKind, raw: unknown) => {
    const r = toRule(kind, raw);
    if (!r) return t.excludeNone;
    if ("exclude" in r) return `${t.excludeAnswer} „${r.exclude === "yes" ? "Ja" : "Nein"}“`;
    if ("excludeOptions" in r) return `${t.excludeAnswer} ${r.excludeOptions.map((o) => `„${o}“`).join(", ")}`;
    return [r.min !== undefined && `${t.min} ${r.min}`, r.max !== undefined && `${t.max} ${r.max}`].filter(Boolean).join(", ");
  };

  const notice =
    status === "saved" ? <Notice kind="ok">{t.saved}</Notice>
    : status === "updated" ? <Notice kind="ok">{t.updated}</Notice>
    : status === "answeredShape" ? <Notice kind="error">{t.answeredShape}</Notice>
    : status === "removed" ? <Notice kind="ok">{t.removed}</Notice>
    : status === "invalid" ? <Notice kind="error">{t.invalid}</Notice>
    : status === "answered" ? <Notice kind="info">{t.answered}</Notice>
    : status === "agg" ? <Notice kind="error">{t.aggWarning}</Notice>
    : status === "error" ? <Notice kind="error">{getMessages().briefing.error}</Notice>
    : null;

  return (
    <section id="fragen" aria-labelledby="fragen-h" className="flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-4">
      <h2 id="fragen-h" className="text-xl font-semibold">{t.title}</h2>
      <p className="text-ink/80">{t.lead}</p>
      {notice}
      {questions?.length ? (
        <ol className="flex flex-col gap-2">
          {questions.map((q, i) => (
            <li key={q.id} className="flex flex-wrap items-start justify-between gap-2 rounded-2xl bg-white p-3">
              <div>
                <p><span className="mr-2 text-neutral-500">{i + 1}.</span>{q.question}</p>
                <p className="text-sm text-muted">
                  {t.kinds[q.kind as QuestionKind]}
                  {Array.isArray(q.options) ? `: ${(q.options as string[]).join(" / ")}` : ""} · {q.required ? ruleText(q.kind as QuestionKind, q.knockout_rule) : t.recommendedLabel}
                </p>
                {q.criterion_id && criterionName.has(q.criterion_id) && (
                  <p className="text-sm text-brand-800">{t.feeds(criterionName.get(q.criterion_id)!)}{mapText(q.rating_map) ? ` (${mapText(q.rating_map)})` : ""}</p>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {i > 0 && (
                  <form action={moveQuestion}>
                    <input type="hidden" name="vacancyId" value={vacancyId} /><input type="hidden" name="questionId" value={q.id} /><input type="hidden" name="dir" value="up" />
                    <button type="submit" aria-label={`${t.moveUp}: ${q.question}`} className="rounded-lg border border-neutral-300 px-2 py-1 text-sm hover:bg-brand-50">↑</button>
                  </form>
                )}
                {i < questions.length - 1 && (
                  <form action={moveQuestion}>
                    <input type="hidden" name="vacancyId" value={vacancyId} /><input type="hidden" name="questionId" value={q.id} /><input type="hidden" name="dir" value="down" />
                    <button type="submit" aria-label={`${t.moveDown}: ${q.question}`} className="rounded-lg border border-neutral-300 px-2 py-1 text-sm hover:bg-brand-50">↓</button>
                  </form>
                )}
                <form action={removeQuestion}>
                  <input type="hidden" name="vacancyId" value={vacancyId} />
                  <input type="hidden" name="questionId" value={q.id} />
                  <button type="submit" className="rounded-lg border border-neutral-300 px-3 py-1 text-sm hover:bg-brand-50">{t.remove}</button>
                </form>
              </div>
              <details className="basis-full rounded-xl border border-neutral-200 p-3">
                <summary className="cursor-pointer text-sm font-medium">{t.edit}</summary>
                <form action={updateQuestion} className="mt-3 grid gap-3">
                  <input type="hidden" name="vacancyId" value={vacancyId} />
                  <input type="hidden" name="questionId" value={q.id} />
                  <QuestionFields criteria={criteria ?? []} q={q} />
                  <button type="submit" className="justify-self-start rounded-lg bg-brand-700 px-4 py-2 font-semibold text-white hover:bg-brand-800">Speichern</button>
                </form>
              </details>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-muted">{t.none}</p>
      )}

      <details className="rounded-2xl border border-neutral-200 bg-white p-3">
        <summary className="cursor-pointer font-medium">{t.add}</summary>
        <form action={addQuestion} className="mt-3 grid gap-3">
          <input type="hidden" name="vacancyId" value={vacancyId} />
          <QuestionFields criteria={criteria ?? []} />
          <button type="submit" className="justify-self-start rounded-lg bg-brand-700 px-4 py-2 font-semibold text-white hover:bg-brand-800">{t.add}</button>
        </form>
      </details>
    </section>
  );
}

type StoredQuestion = { id: string; question: string; kind: string; options: unknown; knockout_rule: unknown; required: boolean; criterion_id: string | null; rating_map: unknown };

/** Fields of the question form; with a stored question as defaults when editing. */
function QuestionFields({ criteria, q }: { criteria: { id: string; name: string }[]; q?: StoredQuestion }) {
  const t = getMessages().questions;
  const kind = (q?.kind ?? "yes_no") as QuestionKind;
  const rule = q ? toRule(kind, q.knockout_rule) : null;
  const map = q ? toRatingMap(q.rating_map) ?? {} : {};
  const options = Array.isArray(q?.options) ? (q!.options as string[]) : [];
  const ex = rule && "exclude" in rule ? rule.exclude : q ? "" : "no";
  const exOpts = rule && "excludeOptions" in rule ? rule.excludeOptions : [];
  const range = rule && !("exclude" in rule) && !("excludeOptions" in rule) ? rule : {};
  const id = (n: string) => (q ? `${n}-${q.id}` : n);
  return (
    <>
      <label className="grid gap-1"><span>{t.question}</span><input name="question" required minLength={5} maxLength={300} defaultValue={q?.question} className={input} /></label>
      <label className="grid gap-1">
        <span>{t.kind}</span>
        <select name="kind" className={input} defaultValue={kind}>
          {(["yes_no", "choice", "number"] as const).map((k) => <option key={k} value={k}>{t.kinds[k]}</option>)}
        </select>
      </label>
      <label className="flex items-start gap-2 rounded-2xl bg-brand-50 p-3">
        <input type="checkbox" name="recommended" className="mt-1" defaultChecked={q ? !q.required : false} />
        <span><span className="font-medium">{t.recommendedLabel}</span><span className="block text-sm text-ink/70">{t.recommendedHint}</span></span>
      </label>
      <label className="grid gap-1">
        <span>{t.criterion}</span>
        <select name="criterionId" className={input} defaultValue={q?.criterion_id ?? ""}>
          <option value="">{t.criterionNone}</option>
          {criteria.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <span className="text-sm text-muted">{t.criterionHint}</span>
      </label>
      <fieldset className="grid gap-2 rounded-2xl bg-white p-3">
        <legend className="text-sm font-medium">{t.kinds.yes_no}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="grid gap-1"><span className="text-sm">{t.ratingYes}</span><input name="ratingYes" type="number" min={1} max={5} defaultValue={map.yes} className={input} /></label>
          <label className="grid gap-1"><span className="text-sm">{t.ratingNo}</span><input name="ratingNo" type="number" min={1} max={5} defaultValue={map.no} className={input} /></label>
        </div>
        <label className="grid gap-1">
          <span>{t.excludeAnswer}</span>
          <select name="excludeAnswer" className={input} defaultValue={ex}>
            <option value="no">Nein</option><option value="yes">Ja</option><option value="">{t.excludeNone}</option>
          </select>
        </label>
      </fieldset>
      <fieldset className="grid gap-2 rounded-2xl bg-white p-3">
        <legend className="text-sm font-medium">{t.kinds.choice}</legend>
        <label className="grid gap-1" htmlFor={id("options")}><span>{t.options}</span><textarea id={id("options")} name="options" rows={3} defaultValue={options.join("\n")} className={input} /></label>
        <label className="grid gap-1" htmlFor={id("excludeOptions")}><span>{t.excludeOptions}</span><textarea id={id("excludeOptions")} name="excludeOptions" rows={2} defaultValue={exOpts.join("\n")} className={input} /></label>
        <label className="grid gap-1" htmlFor={id("ratings")}><span>{t.ratings}</span><textarea id={id("ratings")} name="ratings" rows={2} placeholder={"DE = 5\nD = 4"} defaultValue={options.filter((o) => map[o] !== undefined).map((o) => `${o} = ${map[o]}`).join("\n")} className={input} /></label>
      </fieldset>
      <fieldset className="grid gap-2 rounded-2xl bg-white p-3 sm:grid-cols-2">
        <legend className="text-sm font-medium">{t.kinds.number}</legend>
        <label className="grid gap-1"><span>{t.min}</span><input name="min" inputMode="decimal" defaultValue={"min" in range ? range.min : undefined} className={input} /></label>
        <label className="grid gap-1"><span>{t.max}</span><input name="max" inputMode="decimal" defaultValue={"max" in range ? range.max : undefined} className={input} /></label>
      </fieldset>
    </>
  );
}
