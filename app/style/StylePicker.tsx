"use client";
import { useState, useTransition } from "react";
import { Avatar } from "@/components/look/Avatar";
import { SoundToggle } from "@/components/look/SoundToggle";
import { Icon } from "@/components/ui/Icon";
import { AVATARS, THEMES, avatarInfo, nextUnlock } from "@/lib/look/catalogue";
import { cheer, primeAudio } from "@/lib/look/feedback";
import { levelTitle } from "@/lib/motivation/levels";
import { saveLook } from "./actions";

/** Pick an avatar and a colour theme. Each tap saves and shows on the whole page at once. */
export function StylePicker({
  studentId,
  name,
  level,
  initialAvatar,
  initialTheme,
}: {
  studentId: string;
  name: string;
  level: number;
  initialAvatar: string | null;
  initialTheme: string;
}) {
  const [avatar, setAvatar] = useState(initialAvatar);
  const [theme, setTheme] = useState(initialTheme);
  const [saved, setSaved] = useState({ avatar: initialAvatar, theme: initialTheme });
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [pop, setPop] = useState(0);
  const [, startTransition] = useTransition();
  const next = nextUnlock(level);

  // The header carries the theme for the whole page (app/globals.css), so switching it there
  // recolours everything at once, before the save comes back.
  function showTheme(key: string) {
    const header = document.querySelector<HTMLElement>("header[data-st-theme]");
    if (header) header.dataset.stTheme = key;
  }

  function pick(nextAvatar: string | null, nextTheme: string) {
    primeAudio();
    setAvatar(nextAvatar);
    setTheme(nextTheme);
    setPop((p) => p + 1);
    showTheme(nextTheme);
    cheer("tap");
    startTransition(async () => {
      const r = await saveLook(studentId, nextAvatar, nextTheme);
      if (r.ok) {
        setSaved({ avatar: nextAvatar, theme: nextTheme });
        setNote({ ok: true, text: "Saved" });
      } else {
        setAvatar(saved.avatar);
        setTheme(saved.theme);
        showTheme(saved.theme);
        setNote({ ok: false, text: r.error });
      }
    });
  }

  function locked(need: number) {
    cheer("wrong");
    setNote({ ok: false, text: `That opens at level ${need}. You're level ${level}: keep going!` });
  }

  const tile =
    "relative flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-center text-sm font-semibold transition-colors";

  return (
    <div className="flex flex-col gap-6">
      <section className="flex items-center gap-5 rounded-3xl bg-gradient-to-br from-brand-600 to-brand-700 p-6 text-white shadow-lg">
        <span key={pop} className="st-pick rounded-full ring-4 ring-white/50">
          <Avatar avatar={avatarInfo(avatar)} name={name} size="lg" />
        </span>
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold">Make it yours</h1>
          <p className="text-white/90">
            Level {level} · {levelTitle(level)}
          </p>
          {next && (
            <p className="mt-1 text-sm text-white/80">
              Level {next.level} opens: {next.names.join(", ")}
            </p>
          )}
        </div>
      </section>

      <p role="status" aria-live="polite" className={`-my-3 min-h-5 text-sm font-semibold ${note?.ok ? "text-emerald-700" : "text-orange-700"}`}>
        {note?.text}
      </p>

      <section aria-labelledby="avatar-title" className="flex flex-col gap-3">
        <h2 id="avatar-title" className="text-xl font-bold">
          Avatar
        </h2>
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          <li>
            <button
              type="button"
              aria-pressed={avatar === null}
              onClick={() => pick(null, theme)}
              className={`${tile} w-full ${avatar === null ? "border-brand-600 bg-brand-50 ring-2 ring-brand-600" : "border-slate-200 bg-white hover:border-slate-300"}`}
            >
              <Avatar avatar={null} name={name} size="md" />
              <span>My initial</span>
            </button>
          </li>
          {AVATARS.map((a) => {
            const open = a.level <= level;
            const on = avatar === a.key;
            return (
              <li key={a.key}>
                <button
                  type="button"
                  aria-pressed={on}
                  aria-label={open ? a.name : `${a.name}, opens at level ${a.level}`}
                  onClick={() => (open ? pick(a.key, theme) : locked(a.level))}
                  className={`${tile} w-full ${
                    on
                      ? "border-brand-600 bg-brand-50 ring-2 ring-brand-600"
                      : open
                        ? "border-slate-200 bg-white hover:border-slate-300"
                        : "border-dashed border-slate-300 bg-slate-50 text-slate-500"
                  }`}
                >
                  <Avatar avatar={a} size="md" className={open ? "" : "opacity-40 grayscale"} />
                  <span>{open ? a.name : `Level ${a.level}`}</span>
                  {!open && (
                    <span className="absolute top-2 right-2 grid h-6 w-6 place-items-center rounded-full bg-white text-slate-500 shadow-sm ring-1 ring-slate-200">
                      <Icon name="lock" className="h-3.5 w-3.5" />
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="theme-title" className="flex flex-col gap-3">
        <h2 id="theme-title" className="text-xl font-bold">
          Colour theme
        </h2>
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-7">
          {THEMES.map((t) => {
            const open = t.level <= level;
            const on = theme === t.key;
            return (
              <li key={t.key}>
                <button
                  type="button"
                  aria-pressed={on}
                  aria-label={open ? `${t.name} theme` : `${t.name} theme, opens at level ${t.level}`}
                  onClick={() => (open ? pick(avatar, t.key) : locked(t.level))}
                  className={`${tile} w-full ${
                    on
                      ? "border-brand-600 bg-brand-50 ring-2 ring-brand-600"
                      : open
                        ? "border-slate-200 bg-white hover:border-slate-300"
                        : "border-dashed border-slate-300 bg-slate-50 text-slate-500"
                  }`}
                >
                  <span
                    aria-hidden
                    className={`relative grid h-12 w-12 place-items-center overflow-hidden rounded-full shadow-sm ${open ? "" : "opacity-40"}`}
                    style={{ background: `linear-gradient(135deg, ${t.accent} 50%, ${t.deep} 50%)` }}
                  >
                    {on && <Icon name="check" className="h-6 w-6 text-white" />}
                    {!open && <Icon name="lock" className="h-5 w-5 text-white" />}
                  </span>
                  <span>{open ? t.name : `Level ${t.level}`}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="sound-title" className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-3">
        <h2 id="sound-title" className="sr-only">
          Sounds
        </h2>
        <SoundToggle variant="switch" />
        <p className="px-3 text-sm text-slate-500">
          A little chime and buzz for right answers, level-ups and the daily challenge. Only this device is muted.
        </p>
        <div className="flex flex-wrap gap-2 px-3 pb-1">
          <button
            type="button"
            onClick={() => cheer("right")}
            className="min-h-10 rounded-xl bg-slate-100 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-200"
          >
            Hear a right answer
          </button>
          <button
            type="button"
            onClick={() => cheer("levelUp")}
            className="min-h-10 rounded-xl bg-slate-100 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-200"
          >
            Hear a level-up
          </button>
        </div>
      </section>
    </div>
  );
}
