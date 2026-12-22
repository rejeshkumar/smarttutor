"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { flushProgress } from "@/lib/progress/send";

/** Home: sends pages finished without signal, then refreshes so the cards count them. */
export function SendWaitingPages({ studentId }: { studentId: string }) {
  const router = useRouter();
  useEffect(() => {
    let gone = false;
    const flush = () =>
      flushProgress(studentId).then(
        (r) => {
          if (r.sent > 0 && !gone) router.refresh();
        },
        () => null,
      );
    void flush();
    window.addEventListener("online", flush);
    return () => {
      gone = true;
      window.removeEventListener("online", flush);
    };
  }, [studentId, router]);
  return null;
}
