"use client";
import { useActionState, useState, type ComponentPropsWithoutRef } from "react";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { PIN_LENGTH } from "@/lib/parent/pin";
import { removePin, resetPin, setPin, unlockParent, type PinFormState } from "./actions";

const input = "h-12 rounded-xl border border-slate-300 bg-white px-3";
const label = "flex flex-col gap-1 text-sm font-medium";
const primary = "h-12 rounded-xl bg-brand-600 px-5 font-semibold text-white hover:bg-brand-700 disabled:opacity-60";

function PinInput(props: ComponentPropsWithoutRef<"input">) {
  return (
    <input
      type="password"
      inputMode="numeric"
      pattern="[0-9]*"
      minLength={PIN_LENGTH}
      maxLength={PIN_LENGTH}
      required
      autoComplete="off"
      {...props}
      className={`${input} w-40 text-center text-2xl tracking-[0.4em]`}
    />
  );
}

function Status({ state }: { state: PinFormState }) {
  if (state.error)
    return (
      <p role="alert" className="text-sm font-medium text-red-700">
        {state.error}
      </p>
    );
  if (state.ok)
    return (
      <p role="status" className="text-sm font-medium text-green-700">
        {state.ok}
      </p>
    );
  return null;
}

export function UnlockForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<PinFormState, FormData>(unlockParent, {});
  const [forgot, setForgot] = useState(false);
  if (forgot) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-slate-700">Choose a new PIN. We need your SmartTutor password to know it&apos;s you.</p>
        <NewPinForm kind="reset" next={next} />
        <button type="button" onClick={() => setForgot(false)} className="min-h-11 self-start text-brand-700 underline">
          I remember my PIN
        </button>
      </div>
    );
  }
  return (
    <form action={action} className="flex flex-col items-start gap-4">
      <input type="hidden" name="next" value={next} />
      <label className={label}>
        Parent PIN
        <PinInput name="pin" autoFocus />
      </label>
      <Status state={state} />
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className={primary}>
          {pending ? "Opening…" : "Open Parent view"}
        </button>
        <button type="button" onClick={() => setForgot(true)} className="min-h-11 text-brand-700 underline">
          Forgot PIN?
        </button>
      </div>
    </form>
  );
}

/** A new PIN, typed twice, with the account password. */
export function NewPinForm({ kind, next = "/parent" }: { kind: "set" | "reset"; next?: string }) {
  const [state, action, pending] = useActionState<PinFormState, FormData>(kind === "reset" ? resetPin : setPin, {});
  return (
    <form action={action} className="flex flex-col items-start gap-4">
      <input type="hidden" name="next" value={next} />
      <div className="flex flex-wrap gap-4">
        <label className={label}>
          New PIN (4 numbers)
          <PinInput name="pin" />
        </label>
        <label className={label}>
          Type it again
          <PinInput name="again" />
        </label>
      </div>
      <label className={`${label} w-full max-w-sm`}>
        Your SmartTutor password
        <PasswordInput name="password" required autoComplete="current-password" className={input} />
      </label>
      <Status state={state} />
      <button type="submit" disabled={pending} className={primary}>
        {pending ? "Saving…" : "Save PIN"}
      </button>
    </form>
  );
}

export function RemovePinForm() {
  const [state, action, pending] = useActionState<PinFormState, FormData>(removePin, {});
  return (
    <form action={action} className="flex flex-col items-start gap-4">
      <label className={`${label} w-full max-w-sm`}>
        Your SmartTutor password
        <PasswordInput name="password" required autoComplete="current-password" className={input} />
      </label>
      <Status state={state} />
      <button type="submit" disabled={pending} className="h-12 rounded-xl border border-red-300 px-5 font-semibold text-red-700 disabled:opacity-60">
        {pending ? "Removing…" : "Remove PIN"}
      </button>
    </form>
  );
}
