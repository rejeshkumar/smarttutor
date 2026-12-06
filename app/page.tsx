import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-6 px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">SmartTutor</p>
      <h1 className="text-4xl font-bold leading-tight">Learn one idea at a time.</h1>
      <p className="text-lg text-slate-600">
        Guided lessons with practical examples, saved progress across devices, and soon quizzes, revision and a
        tutor that answers from your chapter.
      </p>
      <div>
        <Link
          href="/login"
          className="inline-block rounded-lg bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-700"
        >
          Sign in or create a family account
        </Link>
      </div>
    </main>
  );
}
