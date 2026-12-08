"use client";
import { useActionState, useState } from "react";
import { type NudgeState, sendNudge } from "@/app/admin/students/actions";

type Props = {
  studentId: string;
  name: string;
  reason: string | null;
  /** Why a nudge can't be sent now, or null. */
  blocked: string | null;
  emailAllowed: boolean;
  initialMessage: string;
  startOpen: boolean;
};

/** The Nudge button on a student's page, and the short form it opens. */
export function NudgeForm({ studentId, name, reason, blocked, emailAllowed, initialMessage, startOpen }: Props) {
  const [open, setOpen] = useState(startOpen && !blocked);
  const [state, action, pending] = useActionState<NudgeState, FormData>(sendNudge, {});

  if (state.ok) {
    return (
      <div role="status" className="rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-green-900">
        {state.message}
      </div>
    );
  }

  if (!open) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setOpen(true)}
          disabled={Boolean(blocked)}
          className="h-11 rounded-lg bg-brand-600 px-5 font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          Nudge {name}
        </button>
        {blocked && <span className="text-sm text-slate-600">{blocked}, so no nudge right now.</span>}
      </div>
    );
  }

  return (
    <form
      action={action}
      aria-labelledby="nudge-title"
      className="flex flex-col gap-5 rounded-2xl border border-brand-100 bg-white p-6 shadow-sm"
    >
      <input type="hidden" name="studentId" value={studentId} />
      <div className="flex flex-col gap-1">
        <h2 id="nudge-title" className="text-xl font-bold">
          Nudge {name}
        </h2>
        {reason && <p className="text-sm text-slate-500">{reason}</p>}
      </div>

      <fieldset className="flex flex-col gap-3" disabled={pending}>
        <legend className="mb-2 text-sm font-semibold">Send it as</legend>
        <label className="flex items-start gap-3">
          <input type="checkbox" name="emailParent" defaultChecked={emailAllowed} disabled={!emailAllowed} className="mt-1 size-5" />
          <span>
            Email to the parent
            <span className="block text-sm text-slate-500">
              {emailAllowed
                ? "Goes to the parent's email address. Children's logins have no real email."
                : "This parent turned off reminder emails."}
            </span>
          </span>
        </label>
        <label className="flex items-start gap-3">
          <input type="checkbox" name="inApp" defaultChecked className="mt-1 size-5" />
          <span>
            Note for {name} in the app
            <span className="block text-sm text-slate-500">Shown at the top of the dashboard until {name} opens a lesson.</span>
          </span>
        </label>
      </fieldset>

      <label className="flex flex-col gap-2 text-sm font-semibold">
        Message
        <textarea
          name="message"
          rows={4}
          maxLength={600}
          required
          defaultValue={initialMessage}
          disabled={pending}
          className="rounded-lg border border-slate-300 px-3 py-2.5 text-[15px] leading-relaxed font-normal"
        />
        <span className="font-normal text-slate-500">Written for you from the reason above. Edit it as you like.</span>
      </label>

      {state.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="h-11 rounded-lg border border-slate-300 px-4 font-semibold text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={pending}
          className="h-11 rounded-lg bg-brand-600 px-5 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {pending ? "Sending…" : "Send nudge"}
        </button>
      </div>
    </form>
  );
}
