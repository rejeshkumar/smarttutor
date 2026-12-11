"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { setClassPreview } from "@/app/dashboard/actions";
import { Avatar } from "@/components/look/Avatar";
import { SoundToggle } from "@/components/look/SoundToggle";
import type { AvatarInfo } from "@/lib/look/catalogue";
import { PREVIEW_GRADES } from "@/lib/curriculum/preview-choice";

/** Admin only: the class the dashboard shows and whether unpublished subjects are listed. */
export type ClassPreview = { grade: string; ownGrade: string; drafts: boolean };

// One round button in the header instead of a row of underlined links, so Parent view, Admin and
// Sign out are one deliberate tap away from a child's lesson screen rather than next to it.
export function ProfileMenu({
  studentName,
  avatar = null,
  showParent,
  showAdmin,
  classPreview,
}: {
  studentName?: string;
  avatar?: AvatarInfo | null;
  showParent: boolean;
  showAdmin: boolean;
  classPreview?: ClassPreview;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const item = "flex min-h-11 w-full items-center rounded-lg px-3 text-left text-slate-800 hover:bg-slate-100";

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={studentName ? `Menu, learning as ${studentName}` : "Menu"}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full py-1 pr-1 pl-1 hover:bg-slate-100 sm:pl-3"
      >
        {studentName && <span className="hidden text-sm text-slate-600 sm:inline">{studentName}</span>}
        {studentName ? (
          <Avatar avatar={avatar} name={studentName} />
        ) : (
          <span
            aria-hidden
            className="grid h-9 w-9 place-items-center rounded-full bg-amber-100 font-semibold text-amber-800 ring-2 ring-amber-300"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
            </svg>
          </span>
        )}
      </button>
      {open && (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 z-30 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 text-sm shadow-xl"
        >
          {studentName && <p className="px-3 pt-1 pb-2 text-xs text-slate-500">Learning as {studentName}</p>}
          <Link role="menuitem" href="/dashboard" className={item} onClick={() => setOpen(false)}>
            Home
          </Link>
          {studentName && (
            <>
              <Link role="menuitem" href="/badges" className={item} onClick={() => setOpen(false)}>
                Level and badges
              </Link>
              <Link role="menuitem" href="/challenge" className={item} onClick={() => setOpen(false)}>
                Daily challenge
              </Link>
              <Link role="menuitem" href="/friends" className={item} onClick={() => setOpen(false)}>
                Friends and league
              </Link>
              <Link role="menuitem" href="/ready" className={item} onClick={() => setOpen(false)}>
                Board-ready score and plan
              </Link>
              <Link role="menuitem" href="/style" className={item} onClick={() => setOpen(false)}>
                Avatar and theme
              </Link>
              <SoundToggle variant="row" />
            </>
          )}
          {showParent && (
            <Link role="menuitem" href="/parent" className={item} onClick={() => setOpen(false)}>
              Parent view
            </Link>
          )}
          {showAdmin && (
            <Link role="menuitem" href="/admin" className={item} onClick={() => setOpen(false)}>
              Admin
            </Link>
          )}
          {showAdmin && classPreview && (
            <form
              action={setClassPreview}
              onSubmit={() => setOpen(false)}
              aria-label="View as a learner in another grade"
              className="mt-1 flex flex-col gap-2 border-t border-slate-100 px-3 pt-2 pb-1"
            >
              <label className="flex items-center justify-between gap-2 text-slate-700">
                <span>View as grade</span>
                <select
                  name="grade"
                  defaultValue={classPreview.grade}
                  className="rounded-md border border-slate-300 bg-white px-2 py-1"
                >
                  {PREVIEW_GRADES.map((g) => (
                    <option key={g} value={g}>
                      {g === classPreview.ownGrade ? `${g} (own)` : g}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2 text-slate-700">
                <input type="checkbox" name="drafts" defaultChecked={classPreview.drafts} className="h-4 w-4" />
                Include draft subjects
              </label>
              <button
                type="submit"
                className="min-h-10 rounded-lg bg-brand-600 px-3 font-semibold text-white hover:bg-brand-700"
              >
                Show
              </button>
              <p className="text-xs text-slate-500">Admin only. Learners always see their own grade.</p>
            </form>
          )}
          <form action="/auth/signout" method="post" className="mt-1 border-t border-slate-100 pt-1">
            <button role="menuitem" type="submit" className={`${item} text-slate-600`}>
              Sign out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
