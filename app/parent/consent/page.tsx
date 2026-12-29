import Link from "next/link";
import { io } from "next/cache";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppHeader } from "@/components/layout/AppHeader";
import { CONSENT_NOTICE, CONSENT_NOTICE_VERSION } from "@/lib/parent/consent";
import { requireParentOpen } from "@/lib/parent/gate";
import { createServerSupabase } from "@/lib/supabase/server";
import { ConsentForm } from "../forms";

export default function ConsentPage() {
  return (
    <Suspense fallback={<p className="mx-auto max-w-3xl px-6 py-10 text-slate-500">Loading…</p>}>
      <Consent />
    </Suspense>
  );
}

async function Consent() {
  await io(); // the parent PIN unlock ends with time
  const supabase = await createServerSupabase();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) redirect("/login");
  await requireParentOpen(supabase, "/parent/consent");
  const [{ data: profile }, { data: family }] = await Promise.all([
    supabase.from("profiles").select("display_name, role").eq("id", userId).maybeSingle(),
    supabase.from("families").select("consent_status, consent_version").eq("owner_user_id", userId).maybeSingle(),
  ]);
  if (!family || profile?.role === "student") redirect("/dashboard");

  return (
    <>
      <AppHeader />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-10">
        <Link href="/parent" className="-my-2.5 flex min-h-11 items-center self-start text-sm text-brand-700 underline">
          ← Parent view
        </Link>
        <h1 className="text-2xl font-bold">Parent consent</h1>
        <p className="text-slate-700">
          India&apos;s data protection law (the DPDP Act) asks us to get a parent&apos;s consent before we handle a
          child&apos;s data. Please read how SmartTutor uses your children&apos;s data.
        </p>
        {family.consent_status === "granted" && family.consent_version === CONSENT_NOTICE_VERSION && (
          <p className="rounded-lg bg-green-50 px-4 py-3 text-green-800">You have already given consent for this notice.</p>
        )}
        <div className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-6">
          {CONSENT_NOTICE.map((section) => (
            <section key={section.heading} className="flex flex-col gap-2">
              <h2 className="font-semibold">{section.heading}</h2>
              <ul className="list-disc space-y-1 pl-5 text-slate-700">
                {section.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </section>
          ))}
          <p className="text-xs text-slate-500">Notice version {CONSENT_NOTICE_VERSION}</p>
        </div>
        <p className="text-sm text-slate-600">
          Our full{" "}
          <Link href="/privacy" className="text-brand-700 underline">Privacy Policy</Link> has more detail, including
          the companies that help us run SmartTutor.
        </p>
        <ConsentForm defaultName={profile?.display_name ?? ""} />
      </main>
    </>
  );
}
