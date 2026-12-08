import { z } from "zod";

/** A word or phrase to remember on a lesson page, with a short meaning in simple words. */
export type KeyTerm = { term: string; meaning: string };

export const MAX_KEY_TERMS = 8;
export const KEY_TERM_MAX = 60;
export const MEANING_MAX = 200;

const KeyTermSchema = z.object({
  term: z.string().trim().min(1).max(KEY_TERM_MAX),
  meaning: z.string().trim().min(1).max(MEANING_MAX),
});

/** Reads key_terms from the database or an AI reply; drops anything malformed or repeated. */
export function parseKeyTerms(value: unknown): KeyTerm[] {
  if (!Array.isArray(value)) return [];
  const out: KeyTerm[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    const parsed = KeyTermSchema.safeParse(item);
    if (!parsed.success) continue;
    const key = parsed.data.term.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(parsed.data);
    if (out.length === MAX_KEY_TERMS) break;
  }
  return out;
}

/** The admin editor shows one key word per line as "word: meaning". */
export function keyTermsToText(terms: KeyTerm[]): string {
  return terms.map((t) => `${t.term}: ${t.meaning}`).join("\n");
}

/** Parses the admin editor's "word: meaning" lines. Returns an error message for a bad line. */
export function keyTermsFromText(text: string): { terms: KeyTerm[] } | { error: string } {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length > MAX_KEY_TERMS) return { error: `Use at most ${MAX_KEY_TERMS} key words on a page.` };
  const terms: KeyTerm[] = [];
  for (const line of lines) {
    const at = line.indexOf(":");
    const term = at > 0 ? line.slice(0, at).trim() : "";
    const meaning = at > 0 ? line.slice(at + 1).trim() : "";
    if (!term || !meaning) return { error: `Write each key word as "word: meaning". Check "${line.slice(0, 40)}".` };
    if (term.length > KEY_TERM_MAX) return { error: `"${term.slice(0, 30)}…" is too long for a key word.` };
    if (meaning.length > MEANING_MAX) return { error: `The meaning of "${term}" is too long (${MEANING_MAX} characters at most).` };
    terms.push({ term, meaning });
  }
  return { terms: parseKeyTerms(terms) };
}

export type TextPart = string | { text: string; term: KeyTerm };

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Splits a page's paragraphs into plain text and highlighted key words. Each key word is
 * highlighted once, where it first appears on the page, so the page stays calm. Longer terms
 * win over shorter ones inside them ("fractional distillation" before "distillation").
 */
export function highlightKeyTerms(paragraphs: string[], terms: KeyTerm[]): TextPart[][] {
  type Hit = { start: number; end: number; term: KeyTerm };
  const hits: Hit[][] = paragraphs.map(() => []);
  const byLength = [...terms].sort((a, b) => b.term.length - a.term.length);
  for (const term of byLength) {
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegex(term.term)}(?![\\p{L}\\p{N}])`, "giu");
    outer: for (const [pi, para] of paragraphs.entries()) {
      for (const m of para.matchAll(re)) {
        const start = m.index;
        const end = start + m[0].length;
        if (hits[pi].some((h) => start < h.end && end > h.start)) continue;
        hits[pi].push({ start, end, term });
        break outer;
      }
    }
  }
  return paragraphs.map((para, pi) => {
    const sorted = hits[pi].sort((a, b) => a.start - b.start);
    const parts: TextPart[] = [];
    let at = 0;
    for (const h of sorted) {
      if (h.start > at) parts.push(para.slice(at, h.start));
      parts.push({ text: para.slice(h.start, h.end), term: h.term });
      at = h.end;
    }
    if (at < para.length) parts.push(para.slice(at));
    return parts;
  });
}

/** All key words of a chapter for the revision list, A to Z, each once. */
export function chapterKeyTerms(pages: Array<{ keyTerms: KeyTerm[] }>): KeyTerm[] {
  const seen = new Map<string, KeyTerm>();
  for (const p of pages) for (const t of p.keyTerms) if (!seen.has(t.term.toLowerCase())) seen.set(t.term.toLowerCase(), t);
  return [...seen.values()].sort((a, b) => a.term.localeCompare(b.term, "en", { sensitivity: "base" }));
}

/** Locks for the lesson's sections: a section opens once every earlier quick check is passed. */
export type SectionQuizState = { sectionId: string; questionCount: number; passed: boolean };

export function lockedSections(
  sectionIds: string[],
  quiz: Map<string, SectionQuizState>,
  startedSectionIds: Set<string>,
): Set<string> {
  const locked = new Set<string>();
  let blocked = false;
  for (const id of sectionIds) {
    // A section the learner already started stays open, so nobody loses their place.
    if (blocked && !startedSectionIds.has(id)) locked.add(id);
    const q = quiz.get(id);
    if (q && q.questionCount > 0 && !q.passed) blocked = true;
  }
  return locked;
}
