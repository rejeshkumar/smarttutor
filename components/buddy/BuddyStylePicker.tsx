"use client";
import { useState, useTransition } from "react";
import { setBuddyStyle } from "@/app/buddy/actions";
import { BUDDY_NAME, BUDDY_STYLES, STYLE_LABELS, type BuddyStyle } from "@/lib/buddy/style";

/**
 * "How should Tara talk?" English, Hinglish or Malayalam mix. Changes show straight away and
 * are saved for the learner in the background.
 */
export function BuddyStylePicker({
  studentId,
  value,
  onChange,
  compact = false,
}: {
  studentId: string;
  value: BuddyStyle;
  onChange?: (style: BuddyStyle) => void;
  compact?: boolean;
}) {
  const [style, setStyle] = useState<BuddyStyle>(value);
  const [, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  function pick(next: BuddyStyle) {
    if (next === style) return;
    const before = style;
    setStyle(next);
    setFailed(false);
    onChange?.(next);
    startTransition(async () => {
      const r = await setBuddyStyle({ studentId, style: next }).catch(() => ({ ok: false }));
      if (!r.ok) {
        setStyle(before);
        onChange?.(before);
        setFailed(true);
      }
    });
  }

  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className={compact ? "sr-only" : "mb-1.5 text-sm font-semibold text-slate-700"}>
        How should {BUDDY_NAME} talk?
      </legend>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={`How should ${BUDDY_NAME} talk?`}>
        {BUDDY_STYLES.map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={style === s}
            title={STYLE_LABELS[s].hint}
            onClick={() => pick(s)}
            className={`min-h-10 rounded-full border px-3.5 py-1.5 text-sm font-medium ${
              style === s
                ? "border-amber-500 bg-amber-100 text-amber-900"
                : "border-slate-200 bg-white text-slate-700 hover:border-amber-300 hover:bg-amber-50"
            }`}
          >
            {STYLE_LABELS[s].label}
          </button>
        ))}
      </div>
      {failed && <p className="text-xs text-orange-700">Couldn&apos;t save that. Try again.</p>}
    </fieldset>
  );
}
