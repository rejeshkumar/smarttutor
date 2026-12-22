"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { markExam } from "@/app/exam/actions";
import { markPaper } from "@/app/papers/actions";

/**
 * Marks the written answers when the result page opens without marks (the learner closed the
 * tab while marking, or the AI was busy), and offers a button if that fails.
 */
export function MarkAgain({
  attemptId,
  kind = "test",
  optional = false,
}: {
  attemptId: string;
  kind?: "test" | "paper";
  /** AI marking is only an extra (the paper is being marked at home): wait to be asked. */
  optional?: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const tried = useRef(false);

  async function mark() {
    setBusy(true);
    setError(null);
    const result = await (kind === "paper" ? markPaper : markExam)(attemptId).catch(() => ({ ok: false as const, error: "Marking failed. Please try again." }));
    setBusy(false);
    if (result.ok) router.refresh();
    else setError(result.error);
  }

  useEffect(() => {
    if (optional || tried.current) return;
    tried.current = true;
    mark();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col items-center gap-2" aria-live="polite">
      {busy ? (
        <p className="text-sm text-slate-600">Marking your written answers…</p>
      ) : (
        <button
          type="button"
          onClick={mark}
          className={
            optional
              ? "min-h-11 px-3 text-sm font-medium text-brand-700 underline"
              : "h-11 rounded-2xl bg-brand-600 px-5 font-semibold text-white hover:bg-brand-700"
          }
        >
          {optional ? "Ask AI to mark it instead" : "Mark my answers"}
        </button>
      )}
      {error && <p className="text-sm text-rose-700">{error}</p>}
    </div>
  );
}
