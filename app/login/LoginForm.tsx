"use client";
import { useActionState, useState } from "react";
import { signIn, signUp, type AuthState } from "./actions";

export function LoginForm({ next }: { next?: string }) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [signInState, signInAction, signingIn] = useActionState<AuthState, FormData>(signIn, {});
  const [signUpState, signUpAction, signingUp] = useActionState<AuthState, FormData>(signUp, {});
  const state = mode === "signin" ? signInState : signUpState;
  const pending = signingIn || signingUp;

  return (
    <form action={mode === "signin" ? signInAction : signUpAction} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next ?? ""} />
      {mode === "signup" && (
        <label className="flex flex-col gap-1 text-sm font-medium">
          Your name (parent or guardian)
          <input name="displayName" autoComplete="name" className="rounded-md border border-slate-300 px-3 py-2" />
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
          className="rounded-md border border-slate-300 px-3 py-2"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium">
        Password
        <input
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete={mode === "signin" ? "current-password" : "new-password"}
          className="rounded-md border border-slate-300 px-3 py-2"
        />
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.info && <p className="text-sm text-green-700">{state.info}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
      >
        {pending ? "Please wait…" : mode === "signin" ? "Sign in" : "Create family account"}
      </button>
      <button
        type="button"
        onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
        className="text-sm text-brand-700 underline"
      >
        {mode === "signin" ? "New here? Create a family account" : "Already have an account? Sign in"}
      </button>
    </form>
  );
}
