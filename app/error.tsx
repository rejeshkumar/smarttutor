"use client";

import Link from "next/link";

/** Friendly page when something on the server fails. The error is already logged and the admins emailed. */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-4 px-6 py-16 text-center">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="text-slate-600">
        Sorry, this page didn&apos;t load. We&apos;ve been told about it. Please try again in a moment.
      </p>
      <div className="flex justify-center gap-4">
        <button
          type="button"
          onClick={() => retry()}
          className="rounded-lg bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-700"
        >
          Try again
        </button>
        <Link href="/dashboard" className="self-center font-semibold text-brand-700 underline underline-offset-4">
          Go to my lessons
        </Link>
      </div>
    </main>
  );
}
