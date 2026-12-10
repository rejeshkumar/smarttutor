"use client";
import Link from "next/link";
import { useState } from "react";
import { SUBJECT_COOKIE } from "@/lib/curriculum/subject-choice";
import { subjectTheme } from "@/lib/curriculum/subject-theme";

export type SubjectChapter = {
  id: string;
  slug: string;
  number: number;
  title: string;
  pct: number;
  /** The chapter the Continue card points at. */
  current?: boolean;
};
export type SubjectGroup = {
  id: string;
  subject: string;
  textbook: string;
  board: string;
  grade: string;
  /** Not published yet: only an admin previewing drafts gets these. */
  draft?: boolean;
  chapters: SubjectChapter[];
};

function rememberSubject(subject: string) {
  document.cookie = `${SUBJECT_COOKIE}=${encodeURIComponent(subject)}; path=/; max-age=31536000; samesite=lax`;
}

// One subject at a time: the learner taps a subject and sees only its chapters.
// The choice is remembered for a year so the dashboard reopens on the same subject.
export function SubjectChapters({ groups, initialId }: { groups: SubjectGroup[]; initialId: string }) {
  const [selectedId, setSelectedId] = useState(initialId);
  const selected = groups.find((g) => g.id === selectedId) ?? groups[0];

  function choose(group: SubjectGroup) {
    setSelectedId(group.id);
    rememberSubject(group.subject);
  }

  const theme = subjectTheme(selected.subject);

  return (
    <div className="flex flex-col gap-3">
      {groups.length > 1 && (
        <div role="tablist" aria-label="Subjects" className="flex gap-1 rounded-2xl bg-slate-200/70 p-1 sm:max-w-md">
          {groups.map((g) => {
            const active = g.id === selected.id;
            const done = g.chapters.filter((c) => c.pct === 100).length;
            return (
              <button
                key={g.id}
                type="button"
                role="tab"
                id={`subject-tab-${g.id}`}
                aria-selected={active}
                aria-controls="subject-panel"
                onClick={() => choose(g)}
                className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-3 font-medium transition-colors ${
                  active ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <span className={`h-2 w-2 shrink-0 rounded-full ${subjectTheme(g.subject).fill}`} aria-hidden />
                {g.subject}
                {g.draft && <DraftBadge />}
                {done > 0 && <span className="sr-only">, {done} chapters done</span>}
              </button>
            );
          })}
        </div>
      )}

      <div
        id="subject-panel"
        role={groups.length > 1 ? "tabpanel" : undefined}
        aria-labelledby={groups.length > 1 ? `subject-tab-${selected.id}` : undefined}
        className="flex flex-col gap-2"
      >
        <p className="text-sm text-slate-500">
          {groups.length > 1
            ? `${selected.textbook} · ${selected.board} Grade ${selected.grade}`
            : `${selected.board} · Grade ${selected.grade} · ${selected.subject} (${selected.textbook})`}
          {selected.draft && (
            <>
              {" "}
              <DraftBadge />{" "}
              <span className="text-amber-800">Not published: learners can&apos;t see this subject yet.</span>
            </>
          )}
        </p>
        <ul className="grid overflow-hidden rounded-2xl border border-slate-200 bg-white sm:grid-cols-2">
          {selected.chapters.map((ch) => (
            <li
              key={ch.id}
              className="border-t border-slate-100 first:border-t-0 sm:[&:nth-child(2)]:border-t-0 sm:odd:border-r"
            >
              <Link
                href={`/learn/${ch.slug}`}
                className="grid min-h-16 grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 hover:bg-slate-50"
              >
                <ProgressRing pct={ch.pct} label={String(ch.number)} color={theme.hex} />
                <span className="flex flex-col">
                  <span className="font-medium leading-snug">{ch.title}</span>
                  <span className="text-xs text-slate-500">
                    Ch {ch.number} · {ch.pct === 0 ? "Not started" : ch.pct === 100 ? "Done" : `${ch.pct}% done`}
                  </span>
                </span>
                {ch.current ? (
                  <span className={`rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold ${theme.text}`}>
                    Now
                  </span>
                ) : (
                  <span aria-hidden className="text-slate-300">
                    ›
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function DraftBadge() {
  return (
    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-amber-800 uppercase">
      Draft
    </span>
  );
}

/** A ring that fills with progress: a tick when done, otherwise the chapter number. */
function ProgressRing({ pct, label, color }: { pct: number; label: string; color: string }) {
  const done = pct === 100;
  return (
    <span
      aria-hidden
      className="grid h-10 w-10 place-items-center rounded-full"
      style={{
        background: `conic-gradient(${color} ${pct}%, var(--color-slate-200) 0)`,
      }}
    >
      <span
        className="grid h-8 w-8 place-items-center rounded-full text-xs font-semibold"
        style={done ? { background: color, color: "#fff" } : { background: "var(--surface, #fff)", color }}
      >
        {done ? "✓" : label}
      </span>
    </span>
  );
}
