"use client";
import { useActionState, useState } from "react";
import { saveFeatureRule, type PlanFormState } from "./actions";

export function FeatureForm({
  feature,
  label,
  detail,
  allowanceLabel,
  mode,
  allowance,
}: {
  feature: string;
  label: string;
  detail: string;
  allowanceLabel: string | null;
  mode: "free" | "paid";
  allowance: number;
}) {
  const [state, action, pending] = useActionState<PlanFormState, FormData>(saveFeatureRule, {});
  const [current, setCurrent] = useState(mode);
  return (
    <form action={action} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <input type="hidden" name="feature" value={feature} />
      <div>
        <h3 className="font-semibold">{label}</h3>
        <p className="text-sm text-slate-600">{detail}</p>
      </div>
      <fieldset className="flex flex-wrap gap-2">
        <legend className="sr-only">Who can use {label}</legend>
        {(["free", "paid"] as const).map((m) => (
          <label
            key={m}
            className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium ${
              current === m ? "border-brand-600 bg-brand-50 text-brand-800" : "border-slate-300 text-slate-700"
            }`}
          >
            <input type="radio" name="mode" value={m} checked={current === m} onChange={() => setCurrent(m)} className="accent-brand-600" />
            {m === "free" ? "Free for everyone" : "Paid plan only"}
          </label>
        ))}
      </fieldset>
      {allowanceLabel ? (
        <label className={`flex flex-wrap items-center gap-2 text-sm ${current === "free" ? "text-slate-400" : "text-slate-700"}`}>
          Free families still get
          <input
            type="number"
            name="allowance"
            min={0}
            max={1000}
            defaultValue={allowance}
            disabled={current === "free"}
            className="h-11 w-20 rounded-lg border border-slate-300 px-2 text-base disabled:bg-slate-50"
          />
          {allowanceLabel}
        </label>
      ) : (
        <input type="hidden" name="allowance" value={0} />
      )}
      {current === "free" && allowanceLabel && <input type="hidden" name="allowance" value={allowance} />}
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className="h-11 rounded-xl bg-brand-600 px-4 font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
          {pending ? "Saving…" : "Save"}
        </button>
        <span aria-live="polite" className={`text-sm ${state.error ? "text-rose-700" : "text-emerald-700"}`}>
          {state.error ?? (state.ok ? "Saved" : "")}
        </span>
      </div>
    </form>
  );
}
