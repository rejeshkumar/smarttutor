import { keyTermsToText, parseKeyTerms } from "@/lib/lesson/key-terms";
import { ANIMATIONS, ANIMATION_KEYS, parseVisual } from "@/lib/lesson/visual";
import {
  PAGE_KINDS,
  PAGE_KIND_LABEL,
  PROBLEM_TEXT_HELP,
  isPageKind,
  parseProblem,
  problemToText,
  type ProblemKind,
} from "@/lib/lesson/practice";
import { Field, StatusSelect, inputClass } from "./fields";

export type LessonPageValues = {
  title: string;
  teaching_text: string;
  practical_example: string | null;
  activity: string | null;
  key_point: string | null;
  formula: string | null;
  printed_page_ref: string | null;
  content_status: string;
  visual?: unknown;
  key_terms?: unknown;
  kind?: string;
  problem?: unknown;
};

const area = `${inputClass} min-h-24`;

/** The inputs of a lesson page, shared by the add and edit forms. */
export function LessonPageFields({ page }: { page?: LessonPageValues }) {
  const visual = parseVisual(page?.visual ?? null);
  const kind = isPageKind(page?.kind) ? page.kind : "teaching";
  const problem = parseProblem(kind, page?.problem ?? null);
  return (
    <>
      <Field label="Page type">
        <select name="kind" defaultValue={kind} className={inputClass}>
          {PAGE_KINDS.map((k) => (
            <option key={k} value={k}>
              {PAGE_KIND_LABEL[k]}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Page title" className="min-w-64 flex-1">
        <input name="title" required maxLength={160} defaultValue={page?.title} className={inputClass} />
      </Field>
      <fieldset className="flex basis-full flex-col gap-2 rounded-lg border border-slate-200 p-4">
        <legend className="px-1 text-sm font-semibold">Problem (Maths problem pages only; leave empty on a teaching page)</legend>
        <textarea
          name="problemText"
          aria-label="Problem"
          maxLength={12000}
          rows={kind === "teaching" ? 4 : 16}
          defaultValue={problemToText(kind, problem)}
          className={`${area} font-mono text-sm`}
          placeholder={"Problem: Solve 2x² + x − 6 = 0\n\nStep: Multiply a × c\nWork: 2 × (−6) = −12\nWhy: The two numbers must multiply to a × c.\n\nAnswer: x = −2 or x = 3/2"}
        />
        <details className="text-xs text-slate-600">
          <summary className="cursor-pointer font-semibold">How to write each type</summary>
          <p className="mt-2">One <code>Key: value</code> per line. A line without a key carries on the line above, so working can span lines.</p>
          <ul className="mt-1 flex list-disc flex-col gap-1 pl-5">
            {(Object.keys(PROBLEM_TEXT_HELP) as ProblemKind[]).map((k) => (
              <li key={k}>
                <strong>{PAGE_KIND_LABEL[k]}:</strong> {PROBLEM_TEXT_HELP[k]}
              </li>
            ))}
          </ul>
        </details>
      </fieldset>
      <Field label="Teaching text (on a problem page, one or two lines that introduce it)" className="basis-full">
        <textarea name="teachingText" required maxLength={8000} rows={6} defaultValue={page?.teaching_text} className={area} />
      </Field>
      <Field label="Practical example (optional)" className="basis-full">
        <textarea name="practicalExample" maxLength={4000} defaultValue={page?.practical_example ?? ""} className={area} />
      </Field>
      <Field label="Try this activity (optional)" className="basis-full">
        <textarea name="activity" maxLength={4000} defaultValue={page?.activity ?? ""} className={area} />
      </Field>
      <Field label="Key point (optional)" className="basis-full">
        <input name="keyPoint" maxLength={1000} defaultValue={page?.key_point ?? ""} className={inputClass} />
      </Field>
      <Field label="Key words to remember (optional, one per line as word: meaning)" className="basis-full">
        <textarea
          name="keyTerms"
          maxLength={3000}
          rows={4}
          defaultValue={keyTermsToText(parseKeyTerms(page?.key_terms))}
          className={area}
          placeholder={"boiling point: The temperature at which a liquid turns into vapour.\ncondenser: The cooled tube where vapour turns back into liquid."}
        />
      </Field>
      <Field label="Formula (optional)" className="min-w-56 flex-1">
        <input name="formula" maxLength={400} defaultValue={page?.formula ?? ""} className={inputClass} />
      </Field>
      <Field label="Textbook page (optional)">
        <input name="printedPageRef" maxLength={40} defaultValue={page?.printed_page_ref ?? ""} className={`${inputClass} w-32`} />
      </Field>
      <fieldset className="flex basis-full flex-wrap items-end gap-4 rounded-lg border border-slate-200 p-4">
        <legend className="px-1 text-sm font-semibold">Picture (optional)</legend>
        <Field label="Icon (one emoji)">
          <input name="visualIcon" maxLength={16} defaultValue={visual?.icon ?? ""} className={`${inputClass} w-24 text-xl`} />
        </Field>
        <Field label="Animation" className="min-w-64 flex-1">
          <select name="visualAnimation" defaultValue={visual?.animation ?? ""} className={inputClass}>
            <option value="">None</option>
            {ANIMATION_KEYS.map((k) => (
              <option key={k} value={k}>
                {ANIMATIONS[k]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Diagram (JSON, clear the box to remove it)" className="basis-full">
          <textarea
            name="visualDiagram"
            maxLength={6000}
            rows={8}
            defaultValue={visual?.diagram ? JSON.stringify(visual.diagram, null, 2) : ""}
            className={`${area} font-mono text-xs`}
            placeholder={'{"kind": "steps", "title": "...", "columns": null, "items": [{"emoji": "🔥", "label": "...", "detail": "..."}]}'}
          />
        </Field>
        <p className="basis-full text-xs text-slate-500">
          Kinds: steps (a process in order), cycle (a process that repeats), compare (two columns; each item&apos;s label
          is the left cell and detail the right), facts (separate ideas) and labels (parts of one thing).
        </p>
      </fieldset>
      <Field label="Visibility">
        <StatusSelect defaultValue={page?.content_status ?? "draft"} />
      </Field>
    </>
  );
}
