import { RichText } from "@/components/papers/RichText";
import { Icon } from "@/components/ui/Icon";
import { formatMarks, parseMarkingPoints } from "@/lib/exam/paper";

const LETTERS = ["A", "B", "C", "D", "E", "F"];

/** A multiple-choice answer after marking: the right option, the learner's pick, the working. */
export function McqReview({
  options,
  chosen,
  keyItem,
}: {
  options: string[];
  chosen: number | string | undefined;
  keyItem: { correct_option: number; explanation: string | null } | undefined;
}) {
  return (
    <div className="flex flex-col gap-1.5 text-sm sm:pl-7">
      <ul className="flex flex-col gap-1">
        {options.map((o, i) => {
          const right = i === keyItem?.correct_option;
          const mine = i === chosen;
          return (
            <li
              key={i}
              className={`flex items-center gap-2 rounded-lg px-2 py-1 ${
                right ? "bg-emerald-50 font-medium text-emerald-800" : mine ? "bg-orange-50 text-orange-800" : "text-slate-600"
              }`}
            >
              <span className="w-5 font-semibold">{LETTERS[i]}.</span>
              <span className="flex-1">{o}</span>
              {right && <Icon name="check" className="h-4 w-4" aria-label="correct answer" />}
              {mine && !right && <span className="text-xs font-semibold">Your answer</span>}
            </li>
          );
        })}
      </ul>
      {chosen === undefined && <p className="text-orange-700">Not answered.</p>}
      {keyItem?.explanation && <p className="text-slate-600">{keyItem.explanation}</p>}
    </div>
  );
}

/** A written answer after marking: what was written, the feedback, marks per point, the model answer. */
export function WrittenReview({
  answer,
  keyItem,
  mark,
  photos,
  marker,
}: {
  answer: string;
  keyItem: { model_answer: string; marking_points: unknown } | undefined;
  mark: {
    awarded: number;
    points: Array<{ awarded: number; comment: string | null }>;
    feedback: string | null;
    transcript?: string | null;
  } | null;
  photos: string[];
  /** While the answer is being marked at home: the steps to give marks to, shown under the model answer. */
  marker?: React.ReactNode;
}) {
  const scheme = parseMarkingPoints(keyItem?.marking_points);
  return (
    <div className="flex flex-col gap-3 text-sm sm:pl-7">
      <div className="flex flex-col gap-2 rounded-xl bg-slate-50 p-3">
        <p className="text-xs font-semibold text-slate-500">Your answer</p>
        {(answer.trim() || photos.length === 0) && (
          <p className="leading-relaxed whitespace-pre-line text-slate-800">{answer.trim() || "Not answered."}</p>
        )}
        {photos.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {photos.map((url, i) => (
              <li key={url}>
                <a href={url} target="_blank" rel="noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element -- short-lived signed link from private storage */}
                  <img src={url} alt={`Photo ${i + 1} of the handwritten answer`} className="h-28 w-24 rounded-lg object-cover ring-1 ring-slate-200" />
                </a>
              </li>
            ))}
          </ul>
        )}
        {mark?.transcript && (
          <details className="group">
            <summary className="cursor-pointer list-none text-xs font-semibold text-brand-700">
              What the marker read from your photo
            </summary>
            <p className="mt-1 leading-relaxed whitespace-pre-line text-slate-700">{mark.transcript}</p>
          </details>
        )}
      </div>
      {mark?.feedback && (
        <p className="flex gap-2 leading-relaxed text-slate-800">
          <Icon name="chat" className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
          {mark.feedback}
        </p>
      )}
      {!marker && scheme.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-slate-500">Where the marks are</p>
          <ul className="mt-1 flex flex-col gap-1.5">
            {scheme.map((p, i) => {
              const got = mark?.points[i]?.awarded ?? null;
              const comment = mark?.points[i]?.comment;
              const state = got === null ? "none" : got >= p.marks ? "full" : got > 0 ? "part" : "zero";
              return (
                <li key={i} className="flex gap-2">
                  <span
                    aria-hidden
                    className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                      state === "full"
                        ? "bg-emerald-600 text-white"
                        : state === "part"
                          ? "bg-amber-500 text-white"
                          : state === "zero"
                            ? "bg-slate-200 text-slate-500"
                            : "bg-slate-100"
                    }`}
                  >
                    {state === "full" ? <Icon name="check" className="h-3.5 w-3.5" /> : state === "part" ? <Icon name="check" className="h-3.5 w-3.5" /> : state === "zero" ? <Icon name="x" className="h-3 w-3" /> : null}
                  </span>
                  <span className="flex-1">
                    <span className="text-slate-800">{p.point}</span>
                    {comment && <span className="block text-xs text-slate-500">{comment}</span>}
                  </span>
                  <span className="shrink-0 font-medium text-slate-600">
                    {got === null ? "" : `${formatMarks(got)}/`}
                    {formatMarks(p.marks)}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {keyItem && (
        <details className="group rounded-xl border border-slate-200" open={Boolean(marker)}>
          <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 font-semibold text-brand-700">
            <Icon name="chevronRight" className="h-4 w-4 transition group-open:rotate-90" />
            Model answer
          </summary>
          <div className="px-3 pb-3">
            <RichText text={keyItem.model_answer} className="text-slate-700" />
          </div>
        </details>
      )}
      {marker}
    </div>
  );
}
