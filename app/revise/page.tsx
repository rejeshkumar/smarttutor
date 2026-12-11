import { io } from "next/cache";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { parseCards, parseToday } from "@/lib/revision/cards";
import { getActiveStudent } from "@/lib/students/active";
import { createServerSupabase } from "@/lib/supabase/server";
import { RevisionFeed } from "./RevisionFeed";

export default function RevisePage({ searchParams }: { searchParams: Promise<{ chapter?: string }> }) {
  return (
    <Suspense fallback={<div className="fixed inset-0 grid place-items-center bg-slate-950 text-white/70">Shuffling cards…</div>}>
      <Revise searchParams={searchParams} />
    </Suspense>
  );
}

async function Revise({ searchParams }: { searchParams: Promise<{ chapter?: string }> }) {
  await io(); // which cards come next depends on the time of the last answers
  const supabase = await createServerSupabase();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login");
  const active = await getActiveStudent(supabase);
  if (!active) redirect("/dashboard");

  // ?chapter=<slug>: revise one chapter; otherwise the chapters the learner has opened.
  const { chapter: slug } = await searchParams;
  let chapter: { id: string; title: string; slug: string } | null = null;
  if (slug) {
    const { data } = await supabase.from("chapters").select("id, title, slug").eq("slug", slug).maybeSingle();
    chapter = data;
  }

  const [{ data: cards }, { data: today }] = await Promise.all([
    supabase.rpc("next_revision_cards", {
      p_student_id: active.id,
      p_chapter_id: chapter?.id,
      p_limit: 10,
    }),
    supabase.rpc("revision_today", { p_student_id: active.id }),
  ]);

  return (
    <RevisionFeed
      studentId={active.id}
      name={active.displayName}
      chapter={chapter}
      initialCards={parseCards(cards)}
      initialToday={parseToday(today)}
    />
  );
}
