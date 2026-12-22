"use client";
import { useActionState, useState } from "react";
import { requestPasswordReset, signIn, signUp, type AuthState } from "./actions";
import { PasswordInput } from "@/components/ui/PasswordInput";

type Mode = "signin" | "signup" | "forgot";

const SUBMIT_LABEL: Record<Mode, string> = {
  signin: "Sign in",
  signup: "Create family account",
  forgot: "Email me a reset link",
};

export function LoginForm({ next }: { next?: string }) {
  const [mode, setMode] = useState<Mode>("signin");
  const [signInState, signInAction, signingIn] = useActionState<AuthState, FormData>(signIn, {});
  const [signUpState, signUpAction, signingUp] = useActionState<AuthState, FormData>(signUp, {});
  const [resetState, resetAction, resetting] = useActionState<AuthState, FormData>(requestPasswordReset, {});
  const state = mode === "signin" ? signInState : mode === "signup" ? signUpState : resetState;
  const action = mode === "signin" ? signInAction : mode === "signup" ? signUpAction : resetAction;
  const pending = signingIn || signingUp || resetting;

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next ?? ""} />
      {mode === "forgot" && (
        <p className="text-sm text-slate-600">
          Enter the email you signed up with and we&apos;ll send a link to choose a new password. Children: ask your
          parent to reset your password.
        </p>
      )}
      {mode === "signup" && (
        <label className="flex flex-col gap-1 text-sm font-medium">
          Your name (parent or guardian)
          <input name="displayName" autoComplete="name" className="h-12 rounded-xl border border-slate-300 px-3" />
        </label>
      )}
      <label className="flex flex-col gap-1 text-sm font-medium">
        {mode === "signin" ? "Email (children: your username)" : "Email"}
        <input
          name="email"
          type={mode === "signin" ? "text" : "email"}
          required
          autoCapitalize="none"
          autoComplete={mode === "signin" ? "username" : "email"}
          className="h-12 rounded-xl border border-slate-300 px-3"
        />
      </label>
      {mode !== "forgot" && (
        <label className="flex flex-col gap-1 text-sm font-medium">
          Password
          <PasswordInput
            name="password"
            required
            minLength={mode === "signup" ? 8 : undefined}
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            className="h-12 rounded-xl border border-slate-300 px-3"
          />
        </label>
      )}
      {mode === "signup" && (
        <label className="flex flex-col gap-1 text-sm font-medium">
          Type the password again
          <PasswordInput
            name="confirmPassword"
            required
            minLength={8}
            autoComplete="new-password"
            className="h-12 rounded-xl border border-slate-300 px-3"
          />
        </label>
      )}
      {state.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.info && <p className="text-sm text-green-700">{state.info}</p>}
      <button
        type="submit"
        disabled={pending}
        className="h-12 rounded-xl bg-brand-600 px-4 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
      >
        {pending ? "Please wait…" : SUBMIT_LABEL[mode]}
      </button>
      {mode === "signin" && (
        <button type="button" onClick={() => setMode("forgot")} className="min-h-11 text-sm text-brand-700 underline">
          Forgot your password?
        </button>
      )}
      <button
        type="button"
        onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
        className="min-h-11 text-sm text-brand-700 underline"
      >
        {mode === "signin" ? "New here? Create a family account" : "Back to sign in"}
      </button>
    </form>
  );
}
