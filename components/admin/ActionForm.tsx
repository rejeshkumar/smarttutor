"use client";
import { useActionState, useEffect, useRef, type ReactNode } from "react";
import type { ActionState } from "@/app/admin/actions";

type Props = {
  action: (prev: ActionState, form: FormData) => Promise<ActionState>;
  children: ReactNode;
  className?: string;
  /** Shown briefly after a successful save. */
  successMessage?: string;
  /** Clear the inputs after a successful save (for "add" forms). */
  resetOnSuccess?: boolean;
  /** Ask before submitting, for deletes. */
  confirmMessage?: string;
  /** Shown while the action runs, for slow actions. */
  pendingMessage?: string;
};

/** A form bound to an admin server action that shows its error or success inline. */
export function ActionForm({
  action,
  children,
  className,
  successMessage,
  resetOnSuccess,
  confirmMessage,
  pendingMessage,
}: Props) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, {});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok && resetOnSuccess) formRef.current?.reset();
  }, [state, resetOnSuccess]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className={className}
      aria-busy={pending}
      onSubmit={(e) => {
        if (confirmMessage && !window.confirm(confirmMessage)) e.preventDefault();
      }}
    >
      <fieldset disabled={pending} className="contents">
        {children}
      </fieldset>
      {state.error && (
        <p role="alert" className="basis-full text-sm text-red-700">
          {state.error}
        </p>
      )}
      {pending && pendingMessage && (
        <p role="status" className="basis-full text-sm text-slate-600">
          {pendingMessage}
        </p>
      )}
      {state.ok && (state.message ?? successMessage) && !pending && (
        <p role="status" className="basis-full text-sm text-green-700">
          {state.message ?? successMessage}
        </p>
      )}
    </form>
  );
}
