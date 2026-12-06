"use client";
import { useCallback, useState } from "react";

export type SaveState = "idle" | "saving" | "saved" | "offline";

type Payload = {
  studentId: string;
  lessonPageId: string;
  completionStatus: "in_progress" | "completed";
};

/** Saves progress to the server with a few retries; reports state for a small status label. */
export function useProgressSync() {
  const [state, setState] = useState<SaveState>("idle");

  const save = useCallback(async (payload: Payload) => {
    setState("saving");
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await fetch("/api/progress", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          keepalive: true,
        });
        if (res.ok) {
          setState("saved");
          return true;
        }
        if (res.status < 500 && res.status !== 429) break; // not retryable
      } catch {
        // network error: retry
      }
      await new Promise((r) => setTimeout(r, 500 * 2 ** attempt));
    }
    setState("offline");
    return false;
  }, []);

  return { state, save };
}
