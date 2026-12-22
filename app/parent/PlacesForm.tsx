"use client";
import { useActionState } from "react";
import { CITY_SUGGESTIONS } from "@/lib/places/cities";
import { saveFamilyPlaces, skipFamilyPlaces, type PlacesState } from "./place-actions";

export type PlacesChild = { id: string; name: string; school: string | null };

/** City and each child's school. Used once on Home, and any time in Parent settings. */
export function PlacesForm({
  city,
  childList,
  offerSkip = false,
}: {
  city: string | null;
  childList: PlacesChild[];
  offerSkip?: boolean;
}) {
  const [state, action, pending] = useActionState<PlacesState, FormData>(saveFamilyPlaces, {});
  return (
    <div className="flex flex-col gap-3">
      <form action={action} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-sm font-medium">
          Your town or city
          <input
            name="city"
            defaultValue={city ?? ""}
            maxLength={60}
            list="city-suggestions"
            autoComplete="address-level2"
            placeholder="e.g. Kochi"
            className="h-12 rounded-xl border border-slate-300 bg-white px-3 text-base"
          />
          <datalist id="city-suggestions">
            {CITY_SUGGESTIONS.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </label>
        {childList.map((child) => (
          <label key={child.id} className="flex flex-col gap-1 text-sm font-medium">
            {child.name}&apos;s school
            <input
              name={`school:${child.id}`}
              defaultValue={child.school ?? ""}
              maxLength={120}
              placeholder="School name"
              className="h-12 rounded-xl border border-slate-300 bg-white px-3 text-base"
            />
          </label>
        ))}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={pending}
            className="min-h-12 rounded-xl bg-brand-600 px-4 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {pending ? "Saving…" : "Save"}
          </button>
          {offerSkip && !state.ok && (
            <button type="submit" formAction={skipFamilyPlaces} className="text-sm text-slate-600 underline">
              Not now
            </button>
          )}
          {state.ok && <p className="text-sm text-brand-700">{state.ok}</p>}
          {state.error && (
            <p role="alert" className="text-sm text-red-700">
              {state.error}
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
