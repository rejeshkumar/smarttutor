import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { PILOT_FREE, PLAN, rupees } from "@/lib/pricing/plan";
import { LegalLinks } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Pricing · SmartTutor",
  description: `One simple plan: ${rupees(PLAN.monthlyRupees)} a month per child, cancel any time, no sales calls.`,
};

const INCLUDED = [
  "Every chapter of Class 9 and 10 Science and Maths, built from the NCERT book",
  "Pictures, animations, labelled formulas and key words on every page",
  "A quick check after each section",
  "Ask the tutor about any page, any time",
  "Chapter tests with 2, 3 and 4-mark answers, typed or handwritten, marked point by point",
  "Parent view and a weekly email about your child's week",
];

const PROMISES = [
  { title: "No sales calls", text: "Nobody will phone you. You decide, from this page." },
  { title: "Pay monthly, cancel any time", text: "No big upfront fee and no loan. Stop whenever you like." },
  { title: "No ads", text: "Your child sees lessons, not adverts." },
];

const FAQ = [
  {
    q: "Is it free right now?",
    a: PILOT_FREE
      ? "Yes. SmartTutor is free while we run the pilot. We'll tell you well before any charge starts, and nothing is charged without you choosing to pay."
      : `New families get ${PLAN.trialDays} days free. After that it is ${rupees(PLAN.monthlyRupees)} a month per child.`,
  },
  {
    q: "What if I have two children?",
    a: `Each child has their own login and progress. The price is per child, ${rupees(PLAN.monthlyRupees)} a month each.`,
  },
  {
    q: "Does it replace school or tuition?",
    a: "It helps your child understand the textbook and practise writing answers the board's way. Many families use it alongside school.",
  },
];

export default function PricingPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-5 py-10 sm:px-6 sm:py-14">
      <Link href="/" className="text-sm font-semibold text-brand-700">
        SmartTutor
      </Link>

      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold leading-tight text-balance sm:text-4xl">One simple plan. No sales calls.</h1>
        <p className="text-lg text-slate-600">A patient tutor for Class 9 and 10 Science and Maths, for less than a single tuition class a month.</p>
      </header>

      <section aria-labelledby="plan-heading" className="flex flex-col gap-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        {PILOT_FREE && (
          <p className="self-start rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200">
            Free during the pilot
          </p>
        )}
        <div className="flex flex-col gap-1">
          <h2 id="plan-heading" className="font-semibold text-slate-600">
            SmartTutor for one child
          </h2>
          <p className="flex items-baseline gap-2">
            <span className="text-5xl font-bold tracking-tight">{rupees(PLAN.monthlyRupees)}</span>
            <span className="text-slate-600">a month</span>
          </p>
          <p className="text-sm text-slate-500">
            {PILOT_FREE
              ? "This is the price after the pilot. You pay nothing now."
              : `${PLAN.trialDays} days free, then ${rupees(PLAN.monthlyRupees)} a month. Cancel any time.`}
          </p>
        </div>
        <ul className="flex flex-col gap-2.5">
          {INCLUDED.map((item) => (
            <li key={item} className="flex gap-3">
              <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <Link
          href="/login"
          className="flex h-12 items-center justify-center rounded-2xl bg-brand-600 px-6 font-semibold text-white hover:bg-brand-700 sm:self-start"
        >
          {PILOT_FREE ? "Create a free family account" : `Start ${PLAN.trialDays} days free`}
        </Link>
      </section>

      <section aria-label="Our promises" className="grid gap-4 sm:grid-cols-3">
        {PROMISES.map((p) => (
          <div key={p.title} className="rounded-2xl bg-slate-100/70 p-4">
            <h3 className="font-semibold">{p.title}</h3>
            <p className="mt-1 text-sm text-slate-600">{p.text}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="faq-heading" className="flex flex-col gap-3">
        <h2 id="faq-heading" className="text-xl font-bold">
          Questions parents ask
        </h2>
        {FAQ.map((f) => (
          <details key={f.q} className="group rounded-2xl border border-slate-200 bg-white">
            <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-4 py-3 font-semibold">
              <Icon name="chevronRight" className="h-4 w-4 shrink-0 text-slate-400 transition group-open:rotate-90" />
              {f.q}
            </summary>
            <p className="px-4 pb-4 text-slate-700">{f.a}</p>
          </details>
        ))}
      </section>
      <LegalLinks />
    </main>
  );
}
