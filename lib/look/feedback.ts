"use client";
// Little sounds and buzzes for right answers, level-ups and the like. Sounds are made on the fly
// with Web Audio (no files to download). Vibration uses the Vibration API where the phone has it
// (Android); iPhones have no such API, so there it is sound only. The mute switch is kept in this
// browser, so a phone can be quiet in class without changing the learner's other devices.
import { useSyncExternalStore } from "react";

const KEY = "st-sound";
const listeners = new Set<() => void>();

export function soundOn(): boolean {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSoundOn(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // Private mode: the switch just won't be remembered.
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => e.key === KEY && l();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

/** The mute switch, for buttons that show and flip it. On by default; true on the server. */
export function useSoundOn(): [boolean, (on: boolean) => void] {
  const on = useSyncExternalStore(subscribe, soundOn, () => true);
  return [on, setSoundOn];
}

let ctx: AudioContext | null = null;

/**
 * Phones only let a page make sound after a tap, so call this at the start of a tap handler, before
 * waiting for the server, to have the speaker ready for the answer.
 */
export function primeAudio() {
  if (typeof window === "undefined" || !soundOn()) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
  } catch {
    ctx = null;
  }
}

type Note = { f: number; at: number; len: number; to?: number; type?: OscillatorType; vol?: number };

// Short, soft and in tune: a rising two-note chime for right, a gentle low bump for wrong (never a
// buzzer), and a four-note fanfare for a level-up or badge.
export const CUES = {
  right: [
    { f: 784, at: 0, len: 0.12 },
    { f: 1175, at: 0.09, len: 0.2 },
  ],
  wrong: [{ f: 330, to: 247, at: 0, len: 0.22, type: "triangle", vol: 0.7 }],
  levelUp: [
    { f: 523, at: 0, len: 0.14 },
    { f: 659, at: 0.11, len: 0.14 },
    { f: 784, at: 0.22, len: 0.14 },
    { f: 1047, at: 0.33, len: 0.4 },
  ],
  tap: [{ f: 1047, at: 0, len: 0.05, vol: 0.4 }],
} satisfies Record<string, Note[]>;

export type Cue = keyof typeof CUES;

const BUZZ: Record<Cue, number | number[]> = {
  right: [18, 50, 18],
  wrong: 70,
  levelUp: [30, 60, 30, 60, 60],
  tap: 8,
};

function play(notes: Note[]) {
  primeAudio();
  if (!ctx) return;
  const t0 = ctx.currentTime + 0.01;
  for (const n of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = n.type ?? "sine";
    osc.frequency.setValueAtTime(n.f, t0 + n.at);
    if (n.to) osc.frequency.exponentialRampToValueAtTime(n.to, t0 + n.at + n.len);
    const peak = 0.14 * (n.vol ?? 1);
    gain.gain.setValueAtTime(0.0001, t0 + n.at);
    gain.gain.exponentialRampToValueAtTime(peak, t0 + n.at + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + n.at + n.len);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0 + n.at);
    osc.stop(t0 + n.at + n.len + 0.05);
  }
}

/** Plays a cue's sound and buzz, unless the learner muted this device. */
export function cheer(cue: Cue) {
  if (typeof window === "undefined" || !soundOn()) return;
  try {
    play(CUES[cue]);
  } catch {
    // No audio on this browser: the buzz and the screen still say it.
  }
  navigator.vibrate?.(BUZZ[cue]);
}
