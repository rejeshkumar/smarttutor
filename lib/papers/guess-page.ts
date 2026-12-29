import "server-only";
import { notFound, redirect } from "next/navigation";
import { getActiveStudent, isLearnerAccount, listAccessibleStudents } from "@/lib/students/active";
import { createServerSupabase } from "@/lib/supabase/server";
import { loadGuessPapers } from "./guess-server";

/** Who is practising (?student=<id>, or the active learner) and their class's guess papers. */
export async function guessPage(searchParams: Promise<Record<string, string | string[] | undefined>>) {
  const supabase = await createServerSupabase();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login");
  const { student: asked } = await searchParams;
  const [active, learner, students] = await Promise.all([getActiveStudent(supabase), isLearnerAccount(supabase), listAccessibleStudents(supabase)]);
  const student = (typeof asked === "string" ? students.find((s) => s.id === asked) : null) ?? active;
  if (!student) redirect("/dashboard");
  const papers = await loadGuessPapers(supabase, student.gradeLevel);
  if (papers.length === 0) notFound();
  return { student, active, learner, papers };
}
