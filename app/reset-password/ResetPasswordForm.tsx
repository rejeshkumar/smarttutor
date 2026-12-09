"use client";
import { useActionState } from "react";
import { setNewPassword, type AuthState } from "../login/actions";
import { PasswordInput } from "@/components/ui/PasswordInput";

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(setNewPassword, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm font-medium">
        New password
        <PasswordInput
          name="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="rounded-md border border-slate-300 px-3 py-2"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium">
        Type it again
        <PasswordInput
          name="confirmPassword"
          required
          minLength={8}
          autoComplete="new-password"
          className="rounded-md border border-slate-300 px-3 py-2"
        />
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
      >
        {pending ? "Please wait…" : "Save new password"}
      </button>
    </form>
  );
}
