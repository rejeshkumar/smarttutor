import { outcome, pendingFor, settle, type PendingProgress } from "./queue";

export type FlushResult = { sent: number; dropped: number; waiting: number };

const TIMEOUT_MS = 10_000;
let running: Promise<unknown> = Promise.resolve();

async function send(p: PendingProgress): Promise<"sent" | "drop" | "keep"> {
  try {
    const res = await fetch("/api/progress", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId: p.studentId, lessonPageId: p.lessonPageId, completionStatus: p.completionStatus }),
      keepalive: true,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return outcome(res.status);
  } catch {
    return "keep"; // no signal
  }
}

/** Sends a learner's waiting pages, oldest first. Calls queue up, so nothing is sent twice at once. */
export function flushProgress(studentId: string): Promise<FlushResult> {
  const run = running.then(async () => {
    const result: FlushResult = { sent: 0, dropped: 0, waiting: 0 };
    for (const p of pendingFor(localStorage, studentId)) {
      const r = await send(p);
      if (r === "keep") break; // the rest would fail too, and order matters
      settle(localStorage, p);
      if (r === "sent") result.sent++;
      else result.dropped++;
    }
    result.waiting = pendingFor(localStorage, studentId).length;
    return result;
  });
  running = run.catch(() => null);
  return run;
}
