import { Suspense } from "react";

type Params = Promise<Record<string, string | string[] | undefined>>;

const COPY = {
  weekly: {
    title: "Weekly summary emails",
    done: "Done. You won't get weekly summary emails any more. You can turn them back on in the Parent view.",
    ask: "Stop the weekly email about your children's progress?",
    button: "Stop weekly emails",
  },
  nudges: {
    title: "Reminder emails",
    done: "Done. You won't get reminder emails from the SmartTutor team any more.",
    ask: "Stop the occasional reminder emails when your child seems stuck?",
    button: "Stop reminder emails",
  },
};

export default function UnsubscribePage({ searchParams }: PageProps<"/unsubscribe">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-4 px-6 py-16">
      <Suspense>
        <Body searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Body({ searchParams }: { searchParams: Params }) {
  const { f, t, done, l } = await searchParams;
  const list = l === "nudges" ? "nudges" : "weekly";
  const copy = COPY[list];
  return (
    <>
      <h1 className="text-2xl font-bold">{copy.title}</h1>
      {done ? (
        <p className="text-slate-700">{copy.done}</p>
      ) : typeof f !== "string" || typeof t !== "string" ? (
        <p className="text-slate-700">This link is incomplete. Turn emails off from the Parent view instead.</p>
      ) : (
        <form
          method="post"
          action={`/api/email/unsubscribe?f=${encodeURIComponent(f)}&t=${encodeURIComponent(t)}${list === "nudges" ? "&l=nudges" : ""}`}
          className="flex flex-col gap-3"
        >
          <p className="text-slate-700">{copy.ask}</p>
          <button type="submit" className="self-start rounded-lg bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700">
            {copy.button}
          </button>
        </form>
      )}
    </>
  );
}
