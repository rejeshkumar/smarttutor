"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { markMotivationSeen } from "@/app/motivation/actions";
import { Avatar } from "@/components/look/Avatar";
import { unlocksAt } from "@/lib/look/catalogue";
import { cheer } from "@/lib/look/feedback";
import type { BadgeInfo } from "@/lib/motivation/badges";
import { levelTitle } from "@/lib/motivation/levels";
import { Medal } from "./Medal";
import { ShareButton } from "./ShareButton";

const COLOURS = [
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#10b981",
  "#3b82f6",
  "#ec4899",
  "#facc15",
];

/** Confetti pieces with fixed pseudo-random spread, so server and client render the same. */
export function Confetti({ count = 36 }: { count?: number }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {Array.from({ length: count }, (_, i) => {
        const r = (n: number) => ((i * 9301 + n * 49297) % 233280) / 233280;
        return (
          <span
            key={i}
            className="st-confetti"
            style={
              {
                left: `${Math.round(r(1) * 100)}%`,
                background: COLOURS[i % COLOURS.length],
                "--dx": `${Math.round((r(2) - 0.5) * 160)}px`,
                "--spin": `${Math.round(360 + r(3) * 720)}deg`,
                "--d": `${(r(4) * 0.8).toFixed(2)}s`,
                "--t": `${(2.2 + r(5) * 1.6).toFixed(2)}s`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
}

/** Full-screen "Level up!" / "New badge" moment, shown once. Closing it marks it seen. */
export function Celebration({
  studentId,
  level,
  levelUp,
  badges,
}: {
  studentId: string;
  level: number;
  levelUp: number | null;
  badges: BadgeInfo[];
}) {
  const [open, setOpen] = useState(true);
  const [, startTransition] = useTransition();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    cheer("levelUp");
  }, []);

  function close() {
    setOpen(false);
    startTransition(() => markMotivationSeen(studentId, level));
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  if (!open) return null;
  const first = badges[0];
  const title = levelUp
    ? "Level up!"
    : badges.length > 1
      ? `${badges.length} new badges!`
      : "New badge!";
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="celebrate-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm"
    >
      <Confetti />
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="st-burst relative flex w-full max-w-sm flex-col items-center gap-4 rounded-3xl bg-gradient-to-b from-violet-600 to-indigo-700 p-6 text-center text-white shadow-2xl">
          <p className="text-sm font-semibold tracking-widest text-white/80 uppercase">
            Nice work
          </p>
          <h2 id="celebrate-title" className="text-3xl font-extrabold">
            {title}
          </h2>
          {levelUp && (
            <div className="flex flex-col items-center gap-1">
              <span className="grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-amber-300 to-orange-500 text-5xl font-black text-white shadow-lg ring-4 ring-white/60">
                {levelUp}
              </span>
              <p className="text-lg font-semibold">
                {levelTitle(levelUp)} unlocked
              </p>
              <Unlocks level={levelUp} onGo={close} />
            </div>
          )}
          {badges.length > 0 && (
            <ul className="flex flex-wrap justify-center gap-3">
              {badges.slice(0, 6).map((b) => (
                <li
                  key={b.key}
                  className="flex w-20 flex-col items-center gap-1"
                >
                  <Medal
                    badge={b}
                    size={
                      levelUp || badges.length > 2
                        ? "sm"
                        : badges.length > 1
                          ? "md"
                          : "lg"
                    }
                  />
                  <span className="text-xs font-semibold leading-tight">
                    {b.name}
                  </span>
                  {badges.length === 1 && !levelUp && (
                    <span className="text-xs text-white/80">{b.how}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-2 flex w-full flex-col gap-2">
            <ShareButton
              card={
                levelUp ? `kind=level` : `kind=badge&badge=${first?.key ?? ""}`
              }
              text={
                levelUp
                  ? `I just reached level ${levelUp} on SmartTutor!`
                  : `I earned the ${first?.name} badge on SmartTutor!`
              }
              label="Share my win"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-white/15 px-4 font-semibold text-white ring-1 ring-white/40 hover:bg-white/25"
            />
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              className="min-h-12 rounded-2xl bg-white px-4 text-lg font-bold text-violet-700 hover:bg-white/90"
            >
              Awesome!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** New avatars and themes opened by this level, with a way to try them on. */
function Unlocks({ level, onGo }: { level: number; onGo: () => void }) {
  const { avatars, themes } = unlocksAt(level);
  if (avatars.length + themes.length === 0) return null;
  const names = [...avatars.map((a) => a.name), ...themes.map((t) => `${t.name} theme`)];
  return (
    <Link
      href="/style"
      onClick={onGo}
      className="mt-2 flex items-center gap-3 rounded-2xl bg-white/15 px-3 py-2 text-left ring-1 ring-white/30 hover:bg-white/25"
    >
      <span className="flex -space-x-2">
        {avatars.map((a) => (
          <Avatar key={a.key} avatar={a} />
        ))}
        {themes.map((t) => (
          <span
            key={t.key}
            aria-hidden
            className="h-9 w-9 rounded-full ring-2 ring-white"
            style={{ background: `linear-gradient(135deg, ${t.accent} 50%, ${t.deep} 50%)` }}
          />
        ))}
      </span>
      <span className="text-sm">
        <span className="block font-semibold">New to try on</span>
        {names.join(", ")}
      </span>
    </Link>
  );
}
