"use client";
import { useEffect, useRef } from "react";

const IDLE_AFTER_MS = 90_000; // stop counting after 90 s with no scroll, key or pointer activity
const FLUSH_EVERY_S = 30;

function send(studentId: string, lessonPageId: string, seconds: number) {
  if (seconds < 1) return;
  void fetch("/api/progress/time", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ studentId, lessonPageId, seconds: Math.min(seconds, 120) }),
    keepalive: true,
  }).catch(() => {
    // Time tracking is best effort; never interrupt the lesson for it.
  });
}

/**
 * Counts the seconds a learner is actively on a lesson page (tab visible and not idle)
 * and reports them for the parent progress view.
 */
export function useActiveTime(studentId: string, lessonPageId: string | undefined) {
  const lastActivity = useRef(0);

  useEffect(() => {
    lastActivity.current = Date.now();
    const mark = () => {
      lastActivity.current = Date.now();
    };
    const events = ["pointerdown", "pointermove", "keydown", "scroll", "wheel", "touchstart"] as const;
    for (const e of events) window.addEventListener(e, mark, { passive: true });
    return () => {
      for (const e of events) window.removeEventListener(e, mark);
    };
  }, []);

  useEffect(() => {
    if (!lessonPageId) return;
    let pending = 0;
    lastActivity.current = Date.now();
    const flush = () => {
      send(studentId, lessonPageId, pending);
      pending = 0;
    };
    const tick = setInterval(() => {
      const visible = document.visibilityState === "visible";
      if (visible && Date.now() - lastActivity.current < IDLE_AFTER_MS) pending += 1;
      if (pending >= FLUSH_EVERY_S) flush();
    }, 1000);
    const onHide = () => {
      if (document.visibilityState === "hidden") flush();
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", flush);
    return () => {
      clearInterval(tick);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [studentId, lessonPageId]);
}
