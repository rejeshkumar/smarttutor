import { TONE_COLOURS, type BadgeInfo } from "@/lib/motivation/badges";
import { Icon } from "@/components/ui/Icon";

const SIZES = { sm: "h-11 w-11 text-xs", md: "h-16 w-16 text-base", lg: "h-28 w-28 text-3xl" } as const;

/** A round badge medal: bright gradient when earned, grey with a lock when not yet. */
export function Medal({ badge, locked = false, size = "md" }: { badge: BadgeInfo; locked?: boolean; size?: keyof typeof SIZES }) {
  const [light, dark] = TONE_COLOURS[badge.tone];
  return (
    <span
      aria-hidden
      className={`relative grid shrink-0 place-items-center rounded-full font-extrabold tracking-tight ${SIZES[size]} ${
        locked ? "bg-slate-100 text-slate-400 ring-2 ring-dashed ring-slate-300" : "text-white shadow-md ring-4 ring-white/70"
      }`}
      style={locked ? undefined : { backgroundImage: `linear-gradient(140deg, ${light}, ${dark})` }}
    >
      {locked ? <Icon name="lock" className={size === "sm" ? "h-4 w-4" : "h-6 w-6"} /> : badge.mark}
    </span>
  );
}
