"use client";
import { useActionState } from "react";
import { createChildLogin, type FormState, giveConsent, resetChildPassword, sendTestEmail } from "./actions";
import { PasswordInput } from "@/components/ui/PasswordInput";

const input = "h-12 rounded-xl border border-slate-300 bg-white px-3";
const primary = "min-h-12 rounded-xl bg-brand-600 px-4 font-semibold text-white hover:bg-brand-700 disabled:opacity-60";
const secondary = "min-h-12 rounded-xl border border-slate-300 bg-white px-4 font-medium hover:bg-slate-50 disabled:opacity-60";

function Status({ state }: { state: FormState }) {
  if (state.error)
    return (
      <p role="alert" className="w-full text-sm text-red-700">
        {state.error}
      </p>
    );
  if (state.ok) return <p className="w-full text-sm text-green-700">{state.ok}</p>;
  return null;
}

export function CreateLoginForm({ studentId, childName }: { studentId: string; childName: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createChildLogin, {});
  return (
    <form action={action} className="flex flex-wrap items-end gap-3">
      <input type="hidden" name="studentId" value={studentId} />
      <label className="flex flex-col gap-1 text-sm font-medium">
        Username for {childName}
        <input name="username" required minLength={3} maxLength={30} autoCapitalize="none" autoComplete="off" className={input} />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium">
        Password
        <PasswordInput name="password" required minLength={8} autoComplete="new-password" className={input} />
      </label>
      <button type="submit" disabled={pending} className={primary}>
        {pending ? "Creating…" : "Create login"}
      </button>
      <Status state={state} />
    </form>
  );
}

export function ResetPasswordForm({ studentId }: { studentId: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(resetChildPassword, {});
  return (
    <form action={action} className="flex flex-wrap items-end gap-3">
      <input type="hidden" name="studentId" value={studentId} />
      <label className="flex flex-col gap-1 text-sm font-medium">
        New password
        <PasswordInput name="password" required minLength={8} autoComplete="new-password" className={input} />
      </label>
      <button type="submit" disabled={pending} className={secondary}>
        {pending ? "Saving…" : "Change password"}
      </button>
      <Status state={state} />
    </form>
  );
}

export function TestEmailButton() {
  const [state, action, pending] = useActionState<FormState>(sendTestEmail, {});
  return (
    <form action={action} className="flex flex-wrap items-center gap-3">
      <button type="submit" disabled={pending} className={secondary}>
        {pending ? "Sending…" : "Send me this week's summary now"}
      </button>
      <Status state={state} />
    </form>
  );
}

export function ConsentForm({ defaultName }: { defaultName: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(giveConsent, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex min-h-11 items-start gap-3 text-sm">
        <input type="checkbox" name="declaredAdultParent" required className="mt-0.5 h-5 w-5 shrink-0" />
        <span>I am over 18 and I am the parent or legal guardian of the children I add to this account.</span>
      </label>
      <label className="flex min-h-11 items-start gap-3 text-sm">
        <input type="checkbox" name="agreed" required className="mt-0.5 h-5 w-5 shrink-0" />
        <span>I have read the notice above and I agree to SmartTutor using my children&apos;s data as it describes.</span>
      </label>
      <label className="flex max-w-sm flex-col gap-1 text-sm font-medium">
        Your full name, as your signature
        <input name="signedName" required minLength={2} maxLength={80} defaultValue={defaultName} autoComplete="name" className={input} />
      </label>
      <Status state={state} />
      <button type="submit" disabled={pending} className={`${primary} self-start`}>
        {pending ? "Saving…" : "I give consent"}
      </button>
    </form>
  );
}
