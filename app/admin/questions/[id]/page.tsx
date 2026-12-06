import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { ActionForm } from "@/components/admin/ActionForm";
import {
  AiBadge,
  Breadcrumbs,
  Field,
  StatusSelect,
  dangerButton,
  inputClass,
  primaryButton,
} from "@/components/admin/fields";
import { getQuizQuestionForAdmin } from "@/lib/admin/repository";
import { adminPageSupabase, NoAdminAccess } from "@/lib/admin/page";
import { deleteQuizQuestion, updateQuizQuestion } from "../../actions";

const OPTION_SLOTS = [0, 1, 2, 3, 4, 5];
const LETTERS = "ABCDEF";

export default function EditQuestionPage({ params }: PageProps<"/admin/questions/[id]">) {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      <EditQuestion params={params} />
    </Suspense>
  );
}

async function EditQuestion({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await adminPageSupabase();
  if (!supabase) return <NoAdminAccess />;
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();
  const q = await getQuizQuestionForAdmin(supabase, id.data);
  if (!q) notFound();
  const chapter = q.chapters;
  const subject = chapter.curriculum_versions;
  const sections = [...chapter.sections].sort((a, b) => a.sequence - b.sequence);
  const options = Array.isArray(q.options) ? q.options.map(String) : [];

  return (
    <>
      <Breadcrumbs
        items={[
          { href: "/admin", label: "Admin" },
          { href: `/admin?grade=${subject.grade}`, label: `Class ${subject.grade}` },
          { href: `/admin/subjects/${subject.id}`, label: subject.subject },
          { href: `/admin/chapters/${chapter.id}#quiz`, label: `Chapter ${chapter.chapter_number}` },
          { label: `Question ${q.sequence}` },
        ]}
      />
      <h1 className="text-2xl font-bold">Quiz question {q.sequence}</h1>
      {q.source === "ai_draft" && (
        <p className="flex items-center gap-2 text-sm text-slate-600">
          <AiBadge /> Drafted by AI from the textbook PDF. Check the answer against the book before publishing.
        </p>
      )}
      <ActionForm
        key={q.id}
        action={updateQuizQuestion}
        successMessage="Saved."
        className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5"
      >
        <input type="hidden" name="id" value={q.id} />
        <Field label="Question">
          <textarea name="prompt" required maxLength={1000} rows={3} defaultValue={q.prompt} className={inputClass} />
        </Field>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-medium">Options (pick the correct one; leave unused boxes blank)</legend>
          {OPTION_SLOTS.map((i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                type="radio"
                name="correctOption"
                value={i}
                defaultChecked={i === q.correct_option}
                aria-label={`Option ${LETTERS[i]} is correct`}
              />
              <span className="w-5 text-sm font-semibold text-slate-500">{LETTERS[i]}</span>
              <input
                name={`option${i}`}
                maxLength={300}
                defaultValue={options[i] ?? ""}
                aria-label={`Option ${LETTERS[i]}`}
                className={`${inputClass} flex-1`}
              />
            </div>
          ))}
        </fieldset>
        <Field label="Why this answer is right (shown after answering)">
          <textarea name="explanation" maxLength={2000} rows={2} defaultValue={q.explanation ?? ""} className={inputClass} />
        </Field>
        <div className="flex flex-wrap gap-4">
          <Field label="Section">
            <select name="sectionId" defaultValue={q.section_id ?? ""} className={inputClass}>
              <option value="">Whole chapter</option>
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.section_code} {s.title}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Difficulty">
            <select name="difficulty" defaultValue={q.difficulty ?? ""} className={inputClass}>
              <option value="">Not set</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </Field>
          <Field label="Status">
            <StatusSelect defaultValue={q.content_status} />
          </Field>
        </div>
        <div>
          <button type="submit" className={primaryButton}>
            Save question
          </button>
        </div>
      </ActionForm>
      <ActionForm action={deleteQuizQuestion} confirmMessage="Delete this quiz question? This can't be undone.">
        <input type="hidden" name="id" value={q.id} />
        <input type="hidden" name="chapterId" value={chapter.id} />
        <button type="submit" className={dangerButton}>
          Delete question
        </button>
      </ActionForm>
    </>
  );
}
