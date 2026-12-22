import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { PrintButton } from "@/components/lesson/PrintButton";
import { SummarySheet } from "@/components/lesson/SummarySheet";
import { getChapterBySlug, getChapterSummary } from "@/lib/curriculum/repository";
import { previewIncludesDrafts } from "@/lib/curriculum/preview";
import { isAdmin } from "@/lib/admin/auth";
import { getActiveStudent, isLearnerAccount } from "@/lib/students/active";
import { createServerSupabase } from "@/lib/supabase/server";

export default function SummaryPage({ params }: PageProps<"/learn/[chapterSlug]/summary">) {
  return (
    <Suspense fallback={<p className="mx-auto max-w-6xl px-6 py-10 text-slate-500">Loading the summary sheet…</p>}>
      <Summary params={params} />
    </Suspense>
  );
}

async function Summary({ params }: { params: Promise<{ chapterSlug: string }> }) {
  const { chapterSlug } = await params;
  const supabase = await createServerSupabase();
  const [active, learner, includeDrafts] = await Promise.all([
    getActiveStudent(supabase),
    isLearnerAccount(supabase),
    previewIncludesDrafts(supabase),
  ]);
  if (!active) redirect("/dashboard");
  const chapter = await getChapterBySlug(supabase, chapterSlug, { includeDrafts });
  if (!chapter) notFound();
  // Admins open a draft sheet from its review page without switching on draft preview; RLS
  // never returns a draft to anyone else.
  const summary = await getChapterSummary(supabase, chapter.id, {
    includeDrafts: includeDrafts || (await isAdmin(supabase)),
  });
  if (!summary) notFound();

  return (
    <>
      <div className="print:hidden">
        <AppHeader studentId={active.id} studentName={active.displayName} showParent={!learner} wide />
      </div>
      <main className="summary-print mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-6 sm:px-6 print:max-w-none print:p-0">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <Link href={`/learn/${chapter.slug}`} className="flex min-h-11 items-center self-start text-sm font-medium text-brand-700 hover:underline print:hidden">
              ← Back to the lessons
            </Link>
            <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
              Chapter {chapter.chapterNumber} · Summary sheet
            </p>
            <h1 className="text-2xl font-bold leading-tight sm:text-3xl">{chapter.title}</h1>
          </div>
          <div className="flex items-center gap-3 print:hidden">
            {summary.status !== "published" && (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
                Draft: only admins see this
              </span>
            )}
            <PrintButton className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold hover:bg-slate-100">
              Print or save as PDF
            </PrintButton>
          </div>
        </div>
        <SummarySheet sheet={summary.sheet} chapterSlug={chapter.slug} sectionCodes={chapter.sections.map((s) => s.code)} />
      </main>
    </>
  );
}
