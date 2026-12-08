// Which subject the dashboard opens on. A learner's last pick wins (kept in a cookie);
// otherwise the subject they studied most recently; otherwise the first one listed.

export const SUBJECT_COOKIE = "st_subject";

export type SubjectOption = { id: string; subject: string; lastActivity: string | null };

export function pickSubject(options: SubjectOption[], remembered: string | undefined): string | null {
  if (options.length === 0) return null;
  if (remembered) {
    const match = options.find((o) => o.id === remembered || o.subject.toLowerCase() === remembered.toLowerCase());
    if (match) return match.id;
  }
  let best: SubjectOption | null = null;
  for (const o of options) {
    if (o.lastActivity && (!best?.lastActivity || o.lastActivity > best.lastActivity)) best = o;
  }
  return (best ?? options[0]).id;
}
