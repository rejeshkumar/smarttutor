"use client";
import type { ActionState } from "@/app/admin/actions";
import { ActionForm } from "./ActionForm";

type Props = {
  id: string;
  action: (prev: ActionState, form: FormData) => Promise<ActionState>;
  isFirst: boolean;
  isLast: boolean;
  label: string;
};

export function MoveButtons({ id, action, isFirst, isLast, label }: Props) {
  const btn = "rounded border border-slate-300 bg-white px-2 py-0.5 text-xs hover:bg-slate-100 disabled:opacity-30";
  return (
    <ActionForm action={action} className="flex gap-1">
      <input type="hidden" name="id" value={id} />
      <button type="submit" name="direction" value="up" disabled={isFirst} className={btn} aria-label={`Move ${label} up`}>
        ↑
      </button>
      <button type="submit" name="direction" value="down" disabled={isLast} className={btn} aria-label={`Move ${label} down`}>
        ↓
      </button>
    </ActionForm>
  );
}
