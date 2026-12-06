import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { ActionForm } from "@/components/admin/ActionForm";
import { LessonPageFields } from "@/components/admin/LessonPageFields";
import { Breadcrumbs, primaryButton } from "@/components/admin/fields";
import { adminPageSupabase, NoAdminAccess } from "@/lib/admin/page";
import { createLessonPage } from "../../../actions";

export default function NewLessonPage({ params }: PageProps<"/admin/sections/[id]/new-page">) {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
      <NewPage params={params} />
    </Suspense>
  );
}

async function NewPage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await adminPageSupabase();
  if (!supabase) return <NoAdminAccess />;
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();
  const { data: section } = await supabase
    .from("sections")
    .select("id, section_code, title, chapters(id, chapter_number, curriculum_versions(id, grade, subject))")
    .eq("id", id.data)
    .maybeSingle();
  if (!section) notFound();
  const chapter = section.chapters;
  const subject = chapter.curriculum_versions;

  return (
    <>
      <Breadcrumbs
        items={[
          { href: "/admin", label: "Admin" },
          { href: `/admin?grade=${subject.grade}`, label: `Class ${subject.grade}` },
          { href: `/admin/subjects/${subject.id}`, label: subject.subject },
          { href: `/admin/chapters/${chapter.id}`, label: `Chapter ${chapter.chapter_number}` },
          { label: "New lesson page" },
        ]}
      />
      <h1 className="text-2xl font-bold">
        New lesson page in {section.section_code} {section.title}
      </h1>
      <ActionForm action={createLessonPage} className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-200 bg-white p-5">
        <input type="hidden" name="sectionId" value={section.id} />
        <LessonPageFields />
        <button type="submit" className={primaryButton}>
          Add lesson page
        </button>
      </ActionForm>
    </>
  );
}
