import type { Diagram, LessonVisual } from "@/lib/lesson/visual";
import { ANIMATION_COMPONENTS } from "./animations";

/** A lesson page's animation and diagram, drawn in the app's own style from stored data. */
export function LessonVisualBlock({ visual }: { visual: LessonVisual | null }) {
  if (!visual) return null;
  const Animation = visual.animation ? ANIMATION_COMPONENTS[visual.animation] : null;
  return (
    <>
      {Animation && <Animation />}
      {visual.diagram && <DiagramView diagram={visual.diagram} />}
    </>
  );
}

const ACCENTS = ["bg-sky-100 text-sky-900", "bg-amber-100 text-amber-900", "bg-emerald-100 text-emerald-900", "bg-rose-100 text-rose-900", "bg-violet-100 text-violet-900", "bg-lime-100 text-lime-900", "bg-orange-100 text-orange-900", "bg-teal-100 text-teal-900"];

export function DiagramView({ diagram }: { diagram: Diagram }) {
  return (
    <figure className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <figcaption className="text-xs font-semibold uppercase tracking-wide text-slate-600">📊 {diagram.title}</figcaption>
      {diagram.kind === "steps" && <Steps diagram={diagram} />}
      {diagram.kind === "cycle" && <Cycle diagram={diagram} />}
      {diagram.kind === "compare" && <Compare diagram={diagram} />}
      {(diagram.kind === "facts" || diagram.kind === "labels") && <Cards diagram={diagram} labels={diagram.kind === "labels"} />}
    </figure>
  );
}

function Item({ item, index, numbered }: { item: Diagram["items"][number]; index: number; numbered?: boolean }) {
  return (
    <div className={`flex h-full flex-col gap-1 rounded-lg p-3 ${ACCENTS[index % ACCENTS.length]}`}>
      <div className="flex items-center gap-2">
        {numbered && (
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/80 text-xs font-semibold">
            {index + 1}
          </span>
        )}
        {item.emoji && (
          <span aria-hidden className="text-2xl">
            {item.emoji}
          </span>
        )}
      </div>
      <p className="font-semibold leading-snug">{item.label}</p>
      {item.detail && <p className="text-sm leading-snug">{item.detail}</p>}
    </div>
  );
}

function Steps({ diagram }: { diagram: Diagram }) {
  return (
    <ol className="flex flex-col items-stretch gap-2 md:flex-row md:items-center">
      {diagram.items.map((item, i) => (
        <li key={i} className="flex flex-col items-center gap-2 md:flex-1 md:flex-row">
          <div className="w-full">
            <Item item={item} index={i} numbered />
          </div>
          {i < diagram.items.length - 1 && (
            <span aria-hidden className="text-2xl text-slate-400 md:rotate-0">
              <span className="md:hidden">↓</span>
              <span className="hidden md:inline">→</span>
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}

function Cycle({ diagram }: { diagram: Diagram }) {
  return (
    <div className="flex flex-col gap-2">
      <ol className="grid gap-2 sm:grid-cols-2">
        {diagram.items.map((item, i) => (
          <li key={i} className="relative">
            <Item item={item} index={i} numbered />
          </li>
        ))}
      </ol>
      <p className="text-center text-sm text-slate-600" aria-label="Then it starts again">
        🔄 After step {diagram.items.length}, it goes back to step 1 and repeats.
      </p>
    </div>
  );
}

function Compare({ diagram }: { diagram: Diagram }) {
  const [a, b] = diagram.columns ?? ["", ""];
  return (
    <table className="w-full border-separate border-spacing-1 text-sm">
      <thead>
        <tr>
          <th scope="col" className="rounded-md bg-sky-200 px-3 py-2 text-left text-sky-950">{a}</th>
          <th scope="col" className="rounded-md bg-amber-200 px-3 py-2 text-left text-amber-950">{b}</th>
        </tr>
      </thead>
      <tbody>
        {diagram.items.map((item, i) => (
          <tr key={i}>
            <td className="rounded-md bg-sky-50 px-3 py-2 align-top">
              {item.emoji && <span aria-hidden className="mr-1">{item.emoji}</span>}
              {item.label}
            </td>
            <td className="rounded-md bg-amber-50 px-3 py-2 align-top">{item.detail}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Cards({ diagram, labels }: { diagram: Diagram; labels: boolean }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {diagram.items.map((item, i) => (
        <li key={i} className={labels ? "border-l-4 border-slate-400 pl-1" : ""}>
          <Item item={item} index={i} />
        </li>
      ))}
    </ul>
  );
}
