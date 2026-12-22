import Link from "next/link";
import { loadLook } from "@/lib/look/load";
import { createServerSupabase } from "@/lib/supabase/server";
import { ProfileMenu, type ClassPreview } from "./ProfileMenu";

export async function AppHeader({
  studentId,
  studentName,
  showAdmin,
  showParent = true,
  wide = false,
  classPreview,
}: {
  /** The learner whose avatar and colour theme to wear. */
  studentId?: string;
  studentName?: string;
  showAdmin?: boolean;
  /** False for a child's own login, which has no Parent view. */
  showParent?: boolean;
  /** Match the wider lesson reading layout. */
  wide?: boolean;
  /** Admin only: which class the dashboard shows, to switch it from the menu. */
  classPreview?: ClassPreview;
}) {
  const look = studentId ? await loadLook(await createServerSupabase(), studentId) : null;
  return (
    // data-st-theme switches the page's brand colours (app/globals.css).
    <header className="border-b border-slate-200 bg-white" data-st-theme={look?.theme.key}>
      <div
        className={`mx-auto flex items-center justify-between gap-4 px-4 py-2 sm:px-6 ${wide ? "max-w-7xl" : "max-w-5xl"}`}
      >
        <Link href="/dashboard" className="flex min-h-11 items-center font-bold text-brand-700">
          SmartTutor
        </Link>
        <ProfileMenu
          studentName={studentName}
          avatar={look?.avatar ?? null}
          showParent={showParent}
          showAdmin={Boolean(showAdmin)}
          classPreview={classPreview}
        />
      </div>
    </header>
  );
}
