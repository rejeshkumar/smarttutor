"use client";
import { Icon } from "@/components/ui/Icon";
import { cheer, primeAudio, useSoundOn } from "@/lib/look/feedback";

/** Mute switch for answer sounds and vibration on this device: a round icon button, or a menu row. */
export function SoundToggle({
  variant = "icon",
  className = "",
}: {
  /** icon: a round button for quiz screens; row: a profile menu item; switch: a settings row. */
  variant?: "icon" | "row" | "switch";
  className?: string;
}) {
  const [on, setOn] = useSoundOn();
  function flip() {
    setOn(!on);
    if (!on) {
      primeAudio();
      cheer("tap");
    }
  }
  if (variant !== "icon") {
    return (
      <button
        type="button"
        role={variant === "row" ? "menuitemcheckbox" : "switch"}
        aria-checked={on}
        onClick={flip}
        className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-slate-800 hover:bg-slate-100 ${className}`}
      >
        <Icon name={on ? "volume" : "volumeOff"} className="h-5 w-5 text-slate-500" />
        <span className="flex-1">Sounds and vibration</span>
        <span
          aria-hidden
          className={`relative h-6 w-10 rounded-full transition-colors ${on ? "bg-brand-600" : "bg-slate-300"}`}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-[left] ${on ? "left-[18px]" : "left-0.5"}`}
          />
        </span>
      </button>
    );
  }
  return (
    <button
      type="button"
      aria-pressed={!on}
      aria-label={on ? "Mute sounds and vibration" : "Turn sounds and vibration on"}
      title={on ? "Sounds on" : "Muted"}
      onClick={flip}
      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-slate-600 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50 ${className}`}
    >
      <Icon name={on ? "volume" : "volumeOff"} className="h-5 w-5" />
    </button>
  );
}
