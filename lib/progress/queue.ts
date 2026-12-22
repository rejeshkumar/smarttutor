// Finished pages wait on the phone until the server has them, so learning without signal is never
// lost. One entry per learner and page: a finished page is never put back to "in progress", and a
// page opened twice is sent once. Entries stay after a sign-out or a closed tab.

export type ProgressStatus = "in_progress" | "completed";
export type PendingProgress = { studentId: string; lessonPageId: string; completionStatus: ProgressStatus; at: number };
type Store = Pick<Storage, "getItem" | "setItem" | "removeItem" | "key" | "length">;

const PREFIX = "st-progress:";
const keyOf = (studentId: string, pageId: string) => `${PREFIX}${studentId}:${pageId}`;

function parse(key: string, raw: string | null): PendingProgress | null {
  const [studentId, lessonPageId] = key.slice(PREFIX.length).split(":");
  try {
    const v = JSON.parse(raw ?? "") as { s?: unknown; at?: unknown };
    if (!studentId || !lessonPageId || typeof v.at !== "number") return null;
    if (v.s !== "in_progress" && v.s !== "completed") return null;
    return { studentId, lessonPageId, completionStatus: v.s, at: v.at };
  } catch {
    return null;
  }
}

/** Keeps a page for sending. Returns false when the phone won't store it (private mode, full). */
export function enqueue(store: Store, p: Omit<PendingProgress, "at">, now: number): boolean {
  const key = keyOf(p.studentId, p.lessonPageId);
  try {
    const before = parse(key, store.getItem(key));
    const s = before?.completionStatus === "completed" ? "completed" : p.completionStatus;
    store.setItem(key, JSON.stringify({ s, at: now }));
    return true;
  } catch {
    return false;
  }
}

/** What still has to be sent for a learner, oldest first, so the last page read arrives last. */
export function pendingFor(store: Store, studentId: string): PendingProgress[] {
  const out: PendingProgress[] = [];
  try {
    for (let i = 0; i < store.length; i++) {
      const key = store.key(i);
      if (!key?.startsWith(`${PREFIX}${studentId}:`)) continue;
      const entry = parse(key, store.getItem(key));
      if (entry) out.push(entry);
    }
  } catch {
    return [];
  }
  return out.sort((a, b) => a.at - b.at);
}

/** Forgets a sent entry, unless the page changed while it was on its way. */
export function settle(store: Store, sent: PendingProgress): void {
  const key = keyOf(sent.studentId, sent.lessonPageId);
  try {
    const now = parse(key, store.getItem(key));
    if (now && now.at === sent.at && now.completionStatus === sent.completionStatus) store.removeItem(key);
  } catch {
    // Storage is unavailable; the entry is sent again next time, which does no harm.
  }
}

/** After a reply: "sent", "drop" (sending it again can't help) or "keep" (try again later). */
export function outcome(status: number): "sent" | "drop" | "keep" {
  if (status >= 200 && status < 300) return "sent";
  // Signed out, too slow or too many requests: worth another try. Other 4xx never succeed.
  if (status === 401 || status === 408 || status === 429 || status >= 500) return "keep";
  return "drop";
}
