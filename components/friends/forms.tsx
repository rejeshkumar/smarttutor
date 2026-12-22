"use client";
import { useActionState, useState } from "react";
import { addFriend, createSquad, inviteToSquad, setFriendsMode, type FriendFormState } from "@/app/friends/actions";
import { Icon } from "@/components/ui/Icon";
import { SQUAD_ADJECTIVES, SQUAD_NOUNS } from "@/lib/friends/squads";

const primary =
  "inline-flex min-h-11 items-center justify-center rounded-2xl bg-violet-600 px-5 font-bold text-white hover:bg-violet-700 disabled:opacity-60";
const field = "min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-base";

function Status({ state }: { state: FriendFormState }) {
  if (state.error)
    return (
      <p role="alert" className="w-full text-sm font-medium text-red-700">
        {state.error}
      </p>
    );
  if (state.ok)
    return (
      <p role="status" className="w-full text-sm font-medium text-emerald-700">
        {state.ok}
      </p>
    );
  return null;
}

/** The learner's own code, big, with copy and share. */
export function CodeCard({ code, name }: { code: string; name: string }) {
  const [copied, setCopied] = useState(false);
  const text = `Be my study buddy on SmartTutor! My friend code is ${code}`;
  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ text });
        return;
      }
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
    }
    await navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl bg-gradient-to-br from-[#0369a1] to-[#6d28d9] p-5 text-center text-white">
      <p className="text-sm font-semibold text-white">{name}&apos;s friend code</p>
      <p className="font-mono text-4xl font-black tracking-[0.25em] sm:text-5xl" aria-label={code.split("").join(" ")}>
        {code}
      </p>
      <button
        type="button"
        onClick={share}
        className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-white px-5 font-bold text-violet-700 hover:bg-violet-50"
      >
        <Icon name="share" className="h-5 w-5" />
        {copied ? "Copied!" : "Share my code"}
      </button>
      <p className="text-xs text-white">Only give it to friends you know from school or home.</p>
    </div>
  );
}

export function AddFriendForm() {
  const [state, action, pending] = useActionState<FriendFormState, FormData>(addFriend, {});
  return (
    <form action={action} className="flex flex-wrap items-end gap-2">
      <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm font-semibold text-slate-700">
        Friend&apos;s code
        <input
          name="code"
          required
          minLength={6}
          maxLength={8}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          placeholder="e.g. K7MQ2P"
          className={`${field} font-mono uppercase tracking-widest placeholder:font-sans placeholder:normal-case placeholder:tracking-normal`}
        />
      </label>
      <button type="submit" disabled={pending} className={primary}>
        {pending ? "Adding…" : "Add friend"}
      </button>
      <Status state={state} />
    </form>
  );
}

export function CreateSquadForm() {
  const [state, action, pending] = useActionState<FriendFormState, FormData>(createSquad, {});
  return (
    <form action={action} className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1 text-sm font-semibold text-slate-700">
          Name
          <select name="adjective" required defaultValue="" className={field}>
            <option value="" disabled>
              Pick one
            </option>
            {SQUAD_ADJECTIVES.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold text-slate-700">
          <span aria-hidden>&nbsp;</span>
          <span className="sr-only">Second word</span>
          <select name="noun" required defaultValue="" className={field}>
            <option value="" disabled>
              Pick one
            </option>
            {SQUAD_NOUNS.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      </div>
      <fieldset className="flex flex-col gap-1">
        <legend className="text-sm font-semibold text-slate-700">Weekly goal: everyone learns at least</legend>
        <div className="mt-1 flex gap-2">
          {[3, 4, 5, 6, 7].map((d) => (
            <label key={d} className="flex-1">
              <input type="radio" name="goalDays" value={d} defaultChecked={d === 5} className="peer sr-only" />
              <span className="grid min-h-11 cursor-pointer place-items-center rounded-xl border border-slate-300 font-bold peer-checked:border-violet-600 peer-checked:bg-violet-600 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-violet-400">
                {d}
              </span>
            </label>
          ))}
        </div>
        <span className="text-xs text-slate-500">days a week</span>
      </fieldset>
      <button type="submit" disabled={pending} className={primary}>
        {pending ? "Starting…" : "Start squad"}
      </button>
      <Status state={state} />
    </form>
  );
}

export function InviteForm({ squadId, friends }: { squadId: string; friends: { studentId: string; name: string }[] }) {
  const [state, action, pending] = useActionState<FriendFormState, FormData>(inviteToSquad, {});
  if (friends.length === 0) return null;
  return (
    <form action={action} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="squadId" value={squadId} />
      <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm font-semibold text-slate-700">
        Invite a friend
        <select name="friendId" required defaultValue="" className={field}>
          <option value="" disabled>
            Choose
          </option>
          {friends.map((f) => (
            <option key={f.studentId} value={f.studentId}>
              {f.name}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-11 items-center rounded-2xl border border-violet-300 bg-white px-4 font-semibold text-violet-700 hover:bg-violet-50 disabled:opacity-60"
      >
        {pending ? "Inviting…" : "Invite"}
      </button>
      <Status state={state} />
    </form>
  );
}

const MODES = [
  { value: "approve", title: "On, and I okay each new friend", hint: "Recommended. New friends wait here until you okay them." },
  { value: "on", title: "On", hint: "Your child adds friends with a code and the friend accepts." },
  { value: "off", title: "Off", hint: "Turning it off removes your children's friends and squads." },
] as const;

/** Parent settings: switch Friends on or off. */
export function FriendsModeForm({ mode, consent }: { mode: "off" | "approve" | "on"; consent: boolean }) {
  const [state, action, pending] = useActionState<FriendFormState, FormData>(setFriendsMode, {});
  return (
    <form action={action} className="flex flex-col gap-2">
      {MODES.map((m) => (
        <label key={m.value} className="flex cursor-pointer min-h-11 items-start gap-3 rounded-xl border border-slate-200 px-3 py-2.5 has-[:checked]:border-brand-600 has-[:checked]:bg-brand-50">
          <input
            type="radio"
            name="mode"
            value={m.value}
            defaultChecked={mode === m.value}
            disabled={!consent && m.value !== "off"}
            className="mt-1"
          />
          <span>
            <span className="block font-medium">{m.title}</span>
            <span className="block text-sm text-slate-600">{m.hint}</span>
          </span>
        </label>
      ))}
      <button
        type="submit"
        disabled={pending}
        className="min-h-12 self-start rounded-xl bg-brand-600 px-4 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save"}
      </button>
      <Status state={state} />
    </form>
  );
}
