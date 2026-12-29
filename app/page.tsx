import Link from "next/link";
import { PILOT_FREE, PLAN, rupees } from "@/lib/pricing/plan";
import { LegalLinks } from "@/components/legal/LegalPage";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-6 px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">SmartTutor</p>
      <h1 className="text-4xl font-bold leading-tight">Learn one idea at a time.</h1>
      <p className="text-lg text-slate-600">
        Class 9 and 10 Science and Maths, page by page from the NCERT book: pictures and animations, a quick check
        after each section, a tutor you can ask about any page, and chapter tests marked the way the board marks.
      </p>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <Link
          href="/login"
          className="inline-block rounded-lg bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-700"
        >
          Sign in or create a family account
        </Link>
        <Link href="/pricing" className="inline-flex min-h-11 items-center font-semibold text-brand-700 underline underline-offset-4">
          {PILOT_FREE ? "Free during the pilot" : `${rupees(PLAN.monthlyRupees)} a month`} · see pricing
        </Link>
      </div>
      <LegalLinks className="mt-8" />
    </main>
  );
}
