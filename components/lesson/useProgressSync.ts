"use client";
import { useCallback, useEffect, useState } from "react";
import { enqueue, type ProgressStatus } from "@/lib/progress/queue";
import { flushProgress } from "@/lib/progress/send";

/** "kept": safe on this phone, waiting for signal. "failed": not saved anywhere. */
export type SaveState = "idle" | "saving" | "saved" | "kept" | "failed";

/** How often to try again while pages wait. Phones often report a signal they don't have. */
const RETRY_MS = 15_000;

/**
 * Saves progress on the phone first and then on the server, so the learner never waits for the
 * network. Waiting pages go out when the signal returns, the app comes back to the front, or the
 * next lesson opens.
 */
export function useProgressSync(studentId: string) {
  const [state, setState] = useState<SaveState>("idle");

  const flush = useCallback(async () => {
    const r = await flushProgress(studentId).catch(() => null);
    if (!r) return setState("failed");
    if (r.waiting > 0) setState("kept");
    else if (r.dropped > 0) setState("failed");
    else if (r.sent > 0) setState("saved");
  }, [studentId]);

  const save = useCallback(
    (lessonPageId: string, completionStatus: ProgressStatus) => {
      setState("saving");
      if (!enqueue(localStorage, { studentId, lessonPageId, completionStatus }, Date.now())) {
        // The phone won't store it: send it straight away instead.
        void fetch("/api/progress", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ studentId, lessonPageId, completionStatus }),
          keepalive: true,
        }).then(
          (res) => setState(res.ok ? "saved" : "failed"),
          () => setState("failed"),
        );
        return;
      }
      void flush();
    },
    [studentId, flush],
  );

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") void flush();
    };
    window.addEventListener("online", flush);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("online", flush);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [flush]);

  useEffect(() => {
    if (state !== "kept") return;
    const id = setInterval(flush, RETRY_MS);
    return () => clearInterval(id);
  }, [state, flush]);

  return { state, save };
}
