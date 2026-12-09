import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { ActionForm } from "@/components/admin/ActionForm";
import { AiBadge, Breadcrumbs, Field, StatusBadge, inputClass, primaryButton } from "@/components/admin/fields";
import { adminPageSupabase, NoAdminAccess } from "@/lib/admin/page";
import { markingPointsToLines, parseMarkingPoints } from "@/lib/exam/paper";
import { updateExamQuestion } from "../../exam-actions";

export default function EditExamQuestionPage({ params }: PageProps<"/admin/exam-questions/[id]">) {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      <EditExamQuestion params={params} />
    </Suspense>
  );
}

async function EditExamQuestion({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await adminPageSupabase();
  if (!supabase) return <NoAdminAccess />;
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();
  const { data: q, error } = await supabase
    .from("exam_questions")
    .select(
      "id, marks, prompt, model_answer, marking_points, section_id, content_status, source, chapters(id, chapter_number, title, sections(id, section_code, title, sequence), curriculum_versions(id, grade, subject))",
    )
    .eq("id", id.data)
    .maybeSingle();
  if (error) throw error;
  if (!q) notFound();
  const chapter = q.chapters;
  const subject = chapter.curriculum_versions;
  const sections = [...chapter.sections].sort((a, b) => a.sequence - b.sequence);

  return (
    <>
      <Breadcrumbs
        items={[
          { href: "/admin", label: "Admin" },
          { href: `/admin?grade=${subject.grade}`, label: `Class ${subject.grade}` },
          { href: `/admin/subjects/${subject.id}`, label: subject.subject },
          { href: `/admin/subjects/${subject.id}/exam-questions`, label: "Chapter test questions" },
          { label: `Chapter ${chapter.chapter_number}` },
        ]}
      />
      <h1 className="flex flex-wrap items-center gap-3 text-2xl font-bold">
        Written question <StatusBadge status={q.content_status} />
      </h1>
      {q.source === "ai_draft" && (
        <p className="flex items-center gap-2 text-sm text-slate-600">
          <AiBadge /> Written by AI from the lesson pages. Check the model answer and marking points against the book.
        </p>
      )}
      <ActionForm
        key={q.id}
        action={updateExamQuestion}
        successMessage="Saved."
        className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5"
      >
        <input type="hidden" name="id" value={q.id} />
        <div className="flex flex-wrap gap-4">
          <Field label="Marks">
            <select name="marks" defaultValue={q.marks} className={inputClass}>
              <option value={2}>2 marks</option>
              <option value={3}>3 marks</option>
              <option value={4}>4 marks</option>
            </select>
          </Field>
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
        </div>
        <Field label="Question">
          <textarea name="prompt" required maxLength={1500} rows={3} defaultValue={q.prompt} className={inputClass} />
        </Field>
        <Field label="Model answer (learners see it after handing in)">
          <textarea name="modelAnswer" required maxLength={4000} rows={6} defaultValue={q.model_answer} className={inputClass} />
        </Field>
        <Field label="Marking points: one per line as “marks | what earns them”; they must add up to the question's marks">
          <textarea
            name="markingPoints"
            required
            rows={5}
            defaultValue={markingPointsToLines(parseMarkingPoints(q.marking_points))}
            className={`${inputClass} font-mono`}
          />
        </Field>
        <button type="submit" className={`${primaryButton} self-start`}>
          Save
        </button>
      </ActionForm>
    </>
  );
}
