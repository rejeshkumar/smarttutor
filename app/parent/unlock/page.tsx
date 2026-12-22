import Link from "next/link";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { loadGate } from "@/lib/parent/gate";
import { isLocked, safeNext } from "@/lib/parent/pin";
import { createServerSupabase } from "@/lib/supabase/server";
import { UnlockForm } from "./forms";

type SearchParams = Promise<{ next?: string | string[] }>;

export default function UnlockPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<p className="mx-auto max-w-md px-6 py-10 text-slate-600">Loading…</p>}>
      <Unlock searchParams={searchParams} />
    </Suspense>
  );
}

async function Unlock({ searchParams }: { searchParams: SearchParams }) {
  await io(); // an unlock ends with time
  const next = safeNext((await searchParams).next);
  const supabase = await createServerSupabase();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) redirect("/login");
  if (!isLocked(await loadGate(supabase))) redirect(next);
  return (
    <>
      <AppHeader />
      <main className="mx-auto flex w-full max-w-md flex-col gap-5 px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold">Parents only</h1>
        <p className="text-slate-700">Type your PIN to see progress and settings.</p>
        <UnlockForm next={next} />
        <Link href="/dashboard" className="flex min-h-11 items-center self-start text-brand-700 underline">
          Back to learning
        </Link>
      </main>
    </>
  );
}
