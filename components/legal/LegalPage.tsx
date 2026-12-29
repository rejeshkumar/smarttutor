import Link from "next/link";
import type { ReactNode } from "react";
import { LEGAL_REVIEWED, LEGAL_UPDATED } from "@/lib/legal/config";

/** Shared layout for the Privacy Policy and Terms: readable width, draft banner, links between them. */
export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-10">
      <Link href="/" className="text-sm text-brand-700 underline">
        ← SmartTutor
      </Link>
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="text-sm text-slate-500">Last updated {LEGAL_UPDATED}</p>
      {!LEGAL_REVIEWED && (
        <p role="note" className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
          This is a draft for our pilot and is being reviewed by a lawyer. It may change before SmartTutor opens to
          everyone.
        </p>
      )}
      <div className="legal flex flex-col gap-6 text-slate-700 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-slate-900 [&_li]:mt-1 [&_section]:flex [&_section]:flex-col [&_section]:gap-2 [&_ul]:list-disc [&_ul]:pl-5">
        {children}
      </div>
      <LegalLinks />
    </main>
  );
}

/** Small row of links to the legal pages, for page footers. */
export function LegalLinks({ className = "" }: { className?: string }) {
  return (
    <nav aria-label="Legal" className={`flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500 ${className}`}>
      <Link href="/privacy" className="underline underline-offset-4 hover:text-slate-700">
        Privacy Policy
      </Link>
      <Link href="/terms" className="underline underline-offset-4 hover:text-slate-700">
        Terms of Use
      </Link>
      <Link href="/pricing" className="underline underline-offset-4 hover:text-slate-700">
        Pricing
      </Link>
    </nav>
  );
}

/** "write to <email>" when a contact address is set, else a neutral fallback. */
export function ContactLine({ email }: { email: string | null }) {
  if (!email) return <>contact the SmartTutor team from the Parent view</>;
  return (
    <>
      write to{" "}
      <a href={`mailto:${email}`} className="text-brand-700 underline">
        {email}
      </a>
    </>
  );
}
