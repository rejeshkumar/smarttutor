import { Suspense } from "react";

export default function UnsubscribePage({ searchParams }: PageProps<"/unsubscribe">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-4 px-6 py-16">
      <h1 className="text-2xl font-bold">Weekly summary emails</h1>
      <Suspense>
        <Body searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Body({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { f, t, done } = await searchParams;
  if (done) {
    return <p className="text-slate-700">Done. You won&apos;t get weekly summary emails any more. You can turn them back on in the Parent view.</p>;
  }
  if (typeof f !== "string" || typeof t !== "string") {
    return <p className="text-slate-700">This link is incomplete. Turn emails off from the Parent view instead.</p>;
  }
  const action = `/api/email/unsubscribe?f=${encodeURIComponent(f)}&t=${encodeURIComponent(t)}`;
  return (
    <form method="post" action={action} className="flex flex-col gap-3">
      <p className="text-slate-700">Stop the weekly email about your children&apos;s progress?</p>
      <button type="submit" className="self-start rounded-lg bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700">
        Stop weekly emails
      </button>
    </form>
  );
}
