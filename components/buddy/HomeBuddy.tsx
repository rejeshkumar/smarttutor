"use client";
import { useState } from "react";
import { homeGreeting } from "@/lib/buddy/lines";
import { BUDDY_NAME, STYLE_LABELS, type BuddyStyle } from "@/lib/buddy/style";
import { Icon } from "@/components/ui/Icon";
import { BuddySays } from "./BuddySays";
import { BuddyStylePicker } from "./BuddyStylePicker";

/**
 * Home: Tara greets the learner by name and cheers the streak. A new learner can also pick how she
 * talks here; after that the choice is on the Me tab.
 */
export function HomeBuddy({
  studentId,
  name,
  style: initialStyle,
  motivation,
  day,
  allDone,
}: {
  studentId: string;
  name: string;
  style: BuddyStyle;
  motivation: { streak: number; todayActive: boolean; xp: number } | null;
  day: string;
  /** Everything on today's list is done. */
  allDone: boolean;
}) {
  const [style, setStyle] = useState(initialStyle);
  const [picking, setPicking] = useState(false);
  const greeting = homeGreeting(style, motivation, name, day, allDone);
  const isNew = !motivation || motivation.xp === 0;
  return (
    <div className="flex flex-col gap-2">
      <BuddySays mood={greeting.mood}>
        <p>{greeting.text}</p>
      </BuddySays>
      {isNew && (
        <div className="ml-[4.5rem] -mt-2 flex flex-col gap-2">
          <button
            type="button"
            aria-expanded={picking}
            onClick={() => setPicking((p) => !p)}
            className="flex min-h-11 items-center gap-1 self-start text-left text-sm font-medium text-slate-600 hover:text-slate-800"
          >
            {BUDDY_NAME} talks in {STYLE_LABELS[style].label}
            <Icon name="chevronRight" className={`h-3.5 w-3.5 transition-transform ${picking ? "rotate-90" : ""}`} />
          </button>
          {picking && <BuddyStylePicker studentId={studentId} value={style} onChange={setStyle} compact />}
        </div>
      )}
    </div>
  );
}
