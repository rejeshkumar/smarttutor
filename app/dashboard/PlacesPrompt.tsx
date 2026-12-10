import { PlacesForm, type PlacesChild } from "@/app/parent/PlacesForm";

/** Asked once, on Home, of parents who haven't said yet. Both answers are optional. */
export function PlacesPrompt({ city, childList }: { city: string | null; childList: PlacesChild[] }) {
  return (
    <section aria-labelledby="places" className="flex flex-col gap-3 rounded-2xl border border-brand-100 bg-brand-50 p-5">
      <div className="flex flex-col gap-1">
        <h2 id="places" className="font-semibold text-slate-900">
          Which town and school are you from?
        </h2>
        <p className="text-sm text-slate-700">
          It helps us see where SmartTutor is used and plan for your syllabus. Both are optional, and you can change them
          later in Parent settings.
        </p>
      </div>
      <PlacesForm city={city} childList={childList} offerSkip />
    </section>
  );
}
