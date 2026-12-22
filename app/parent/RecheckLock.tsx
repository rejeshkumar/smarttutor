"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** When the phone is picked up again, asks the server whether Parent view is still open. */
export function RecheckLock() {
  const router = useRouter();
  useEffect(() => {
    const check = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
  }, [router]);
  return null;
}
