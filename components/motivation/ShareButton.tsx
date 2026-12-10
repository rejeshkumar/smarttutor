"use client";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";

/**
 * Shares a story-sized picture (1080 x 1920) of a win. On phones this opens the share sheet,
 * so the learner can pick WhatsApp status or an Instagram story; elsewhere the picture downloads.
 */
export function ShareButton({
  card,
  text,
  label = "Share",
  className,
}: {
  /** Query string for /api/share, e.g. "kind=badge&badge=streak_7". */
  card: string;
  text: string;
  label?: string;
  className?: string;
}) {
  const [state, setState] = useState<"idle" | "busy" | "saved" | "error">("idle");

  async function share() {
    setState("busy");
    try {
      const res = await fetch(`/api/share?${card}`);
      if (!res.ok) throw new Error(String(res.status));
      const blob = await res.blob();
      const file = new File([blob], "smarttutor-win.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], text });
        } catch (e) {
          if ((e as Error).name !== "AbortError") throw e;
        }
        setState("idle");
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setState("saved");
    } catch {
      setState("error");
    }
  }

  return (
    <span className="inline-flex flex-col items-center gap-1">
      <button
        type="button"
        onClick={share}
        disabled={state === "busy"}
        className={
          className ??
          "inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
        }
      >
        <Icon name="share" className="h-5 w-5" />
        {state === "busy" ? "Making your card…" : label}
      </button>
      <span aria-live="polite" className="text-xs text-slate-500">
        {state === "saved" && "Picture saved. Post it from your photos."}
        {state === "error" && "Couldn't make the card. Try again."}
      </span>
    </span>
  );
}
