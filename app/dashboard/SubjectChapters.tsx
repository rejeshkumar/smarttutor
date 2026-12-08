"use client";
import Link from "next/link";
import { useState } from "react";
import { SUBJECT_COOKIE } from "@/lib/curriculum/subject-choice";

export type SubjectChapter = { id: string; slug: string; number: number; title: string; pct: number };
export type SubjectGroup = {
  id: string;
  subject: string;
  textbook: string;
  board: string;
  grade: string;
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

  return (
    <div className="flex flex-col gap-5">
      {groups.length > 1 && (
        <div role="tablist" aria-label="Subjects" className="flex gap-2 overflow-x-auto pb-1">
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
                className={`flex shrink-0 flex-col items-start rounded-xl border px-4 py-2.5 text-left transition-colors ${
                  active
                    ? "border-brand-600 bg-brand-50 text-brand-700"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <span className="font-semibold">{g.subject}</span>
                <span className={`text-xs ${active ? "text-brand-700/80" : "text-slate-500"}`}>
                  {g.chapters.length} chapters{done > 0 ? ` · ${done} done` : ""}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div
        id="subject-panel"
        role={groups.length > 1 ? "tabpanel" : undefined}
        aria-labelledby={groups.length > 1 ? `subject-tab-${selected.id}` : undefined}
        className="flex flex-col gap-3"
      >
        <p className="text-sm text-slate-500">
          {groups.length > 1
            ? `${selected.textbook} · ${selected.board} Grade ${selected.grade}`
            : `${selected.board} · Grade ${selected.grade} · ${selected.subject} (${selected.textbook})`}
        </p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {selected.chapters.map((ch) => (
            <li key={ch.id}>
              <Link
                href={`/learn/${ch.slug}`}
                className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:border-brand-600"
              >
                <span className="text-sm font-semibold text-brand-700">Chapter {ch.number}</span>
                <span className="text-lg font-semibold">{ch.title}</span>
                <span className="h-2 w-full overflow-hidden rounded-full bg-slate-100" aria-hidden>
                  <span className="block h-full bg-brand-600" style={{ width: `${ch.pct}%` }} />
                </span>
                <span className="text-sm text-slate-600">
                  {ch.pct === 0 ? "Not started" : ch.pct === 100 ? "Completed" : `${ch.pct}% complete · Resume`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
