import type { ReactNode } from "react";
import type { BuddyMood } from "@/lib/buddy/lines";
import { Buddy } from "./Buddy";

/** Tara with a speech bubble beside her. */
export function BuddySays({
  mood,
  children,
  size = "h-16 w-16",
  className = "",
}: {
  mood: BuddyMood;
  children: ReactNode;
  size?: string;
  className?: string;
}) {
  return (
    <div className={`flex items-end gap-2 ${className}`}>
      <Buddy mood={mood} className={size} />
      <div className="st-pop relative mb-2 min-w-0 rounded-2xl rounded-bl-md bg-amber-50 px-3.5 py-2.5 text-[0.95rem] leading-snug text-amber-950 ring-1 ring-amber-200">
        {children}
      </div>
    </div>
  );
}
