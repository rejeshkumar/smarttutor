/** What a learner said about a guess question they practised, kept on their device only. */
export type PracticeMark = "right" | "again";
export const practiceStore = (studentId: string) => `st-guess-${studentId}`;

export function parsePracticeMarks(raw: string | null): Record<string, PracticeMark> {
  try {
    const all: unknown = JSON.parse(raw ?? "{}");
    if (!all || typeof all !== "object") return {};
    return Object.fromEntries(Object.entries(all).filter((e): e is [string, PracticeMark] => e[1] === "right" || e[1] === "again"));
  } catch {
    return {};
  }
}
