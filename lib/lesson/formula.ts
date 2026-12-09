// Splits a lesson page's formula text into the equation and what each symbol means, so the
// page can typeset the equation and label its symbols underneath. AI drafts write formulas as
// "W = F × s, where W is work, F is force, s is displacement"; hand-written ones may add a note
// in brackets instead. Anything that doesn't parse stays as a plain note. Pure, so it is tested.

export type ParsedFormula = { equation: string; symbols: { symbol: string; meaning: string }[]; note: string | null };

const SYMBOL = /^(\S{1,8})\s+(?:is|are|=|means|stands for)\s+(?:the\s+)?(.+)$/i;

export function parseFormula(text: string): ParsedFormula {
  const trimmed = text.trim();
  const where = trimmed.match(/^(.*?),?\s+where\s+(.+)$/i);
  if (where) {
    const parts = where[2]
      .replace(/\.$/, "")
      .split(/;\s*|,\s*(?:and\s+)?|\s+and\s+/i)
      .map((p) => p.trim())
      .filter(Boolean);
    const symbols = parts.map((p) => p.match(SYMBOL)).map((m) => (m ? { symbol: m[1].trim(), meaning: m[2].trim() } : null));
    if (symbols.length > 0 && symbols.every(Boolean)) {
      return { equation: where[1].trim(), symbols: symbols as ParsedFormula["symbols"], note: null };
    }
    return { equation: where[1].trim(), symbols: [], note: `where ${where[2].trim()}` };
  }
  const bracket = trimmed.match(/^(.*?)\s*\(([^()]+)\)\s*$/);
  if (bracket && bracket[1]) return { equation: bracket[1].trim(), symbols: [], note: bracket[2].trim() };
  return { equation: trimmed, symbols: [], note: null };
}
