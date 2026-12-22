"use client";
import { useActionState } from "react";
import { addStudent, type AddStudentState } from "./actions";

export function AddStudentForm() {
  const [state, action, pending] = useActionState<AddStudentState, FormData>(addStudent, {});
  return (
    <form action={action} className="flex flex-wrap items-end gap-3">
      <label className="flex flex-col gap-1 text-sm font-medium">
        Child&apos;s first name
        <input name="displayName" required maxLength={60} className="h-12 rounded-xl border border-slate-300 bg-white px-3" />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium">
        Grade
        <select name="gradeLevel" defaultValue="9" className="h-12 rounded-xl border border-slate-300 bg-white px-3">
          {["6", "7", "8", "9", "10", "11", "12"].map((g) => (
            <option key={g} value={g}>
              Grade {g}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium">
        <span>
          School <span className="font-normal text-slate-500">(optional)</span>
        </span>
        <input name="school" maxLength={120} className="h-12 rounded-xl border border-slate-300 bg-white px-3" />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="h-12 rounded-xl bg-brand-600 px-4 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
      >
        {pending ? "Adding…" : "Add child"}
      </button>
      {state.error && (
        <p role="alert" className="w-full text-sm text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}
