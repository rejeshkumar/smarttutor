import "server-only";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import { isAdmin } from "./auth";

/** For admin pages: the user's Supabase client when they are an admin, otherwise null. */
export async function adminPageSupabase() {
  const supabase = await createServerSupabase();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) redirect("/login?next=/admin");
  return (await isAdmin(supabase)) ? supabase : null;
}

export function NoAdminAccess() {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-6">
      <h1 className="text-xl font-bold">Admin access needed</h1>
      <p className="text-slate-600">
        This area is for people who manage classes, subjects and chapters. Ask the SmartTutor owner to give your account
        the admin role.
      </p>
      <Link href="/dashboard" className="text-brand-700 underline">
        Back to the dashboard
      </Link>
    </div>
  );
}
