import { z } from "zod";
import { ANIMATION_KEYS, ANIMATIONS, Diagram, DIAGRAM_KINDS, type AnimationKey } from "./visual";

/**
 * A chapter's one-page summary sheet for quick revision: numbered, colour-coded panels with short
 * points (and a diagram, a key formula or a small table), a formula card and a strip of exam
 * traps. Stored as data in chapter_summaries.sheet, never HTML, so it always renders in the app's
 * style and can't carry scripts. AI drafts it from the chapter's lessons; admins edit and publish.
 *
 * Points may mark a few words **bold**; nothing else is markup.
 */

export const SUMMARY_COLORS = ["blue", "teal", "violet", "pink", "orange", "green", "slate"] as const;
export type SummaryColor = (typeof SUMMARY_COLORS)[number];

export const MAX_PANELS = 9;
const MAX_POINTS = 6;
const MAX_FORMULAS = 10;
const MAX_TRAPS = 3;

const text = (max: number) =>
  z
    .string()
    .transform((v) => v.replace(/\s+/g, " ").trim().slice(0, max));
const optionalText = (max: number) =>
  z
    .unknown()
    .optional()
    .transform((v) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) || null : null));

const color = z
  .unknown()
  .optional()
  .transform((v): SummaryColor => (SUMMARY_COLORS.includes(v as SummaryColor) ? (v as SummaryColor) : "slate"));

const animation = z
  .unknown()
  .optional()
  .transform((v): AnimationKey | null => (typeof v === "string" && v in ANIMATIONS ? (v as AnimationKey) : null));

/** A small table: 2 to 4 columns, up to 8 rows; rows are padded or cut to the column count. */
const Table = z
  .object({
    columns: z.array(text(40)).transform((c) => c.slice(0, 4)),
    rows: z.array(z.array(z.unknown())).transform((r) => r.slice(0, 8)),
  })
  .transform((t) => {
    const columns = t.columns;
    const rows = t.rows
      .map((row) => columns.map((_, i) => (typeof row[i] === "string" ? (row[i] as string).replace(/\s+/g, " ").trim().slice(0, 120) : "")))
      .filter((row) => row.some(Boolean));
    return { columns, rows };
  });
export type SummaryTable = { columns: string[]; rows: string[][] };

export type SummaryPanel = {
  title: string;
  color: SummaryColor;
  /** The lesson section it sums up ("6.2"), so the panel can open that section. */
  sectionCode: string | null;
  points: string[];
  formula: string | null;
  table: SummaryTable | null;
  diagram: Diagram | null;
  animation: AnimationKey | null;
};

export type SummaryFormula = { formula: string; use: string };
export type SummaryTrap = { kind: "trap" | "asked"; text: string };

export type SummarySheet = {
  intro: string;
  panels: SummaryPanel[];
  formulas: SummaryFormula[];
  traps: SummaryTrap[];
};

function parsePanel(raw: unknown): SummaryPanel | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const title = optionalText(80).parse(r.title);
  if (!title) return null;
  const points = (Array.isArray(r.points) ? r.points : [])
    .map((p) => optionalText(240).parse(p))
    .filter((p): p is string => Boolean(p))
    .slice(0, MAX_POINTS);
  const table = r.table ? (Table.safeParse(r.table).data ?? null) : null;
  const diagram = r.diagram ? (Diagram.safeParse(r.diagram).data ?? null) : null;
  const panel: SummaryPanel = {
    title,
    color: color.parse(r.color),
    sectionCode: optionalText(12).parse(r.section_code ?? r.sectionCode),
    points,
    formula: optionalText(120).parse(r.formula),
    table: table && table.columns.length >= 2 && table.rows.length > 0 ? table : null,
    diagram,
    animation: animation.parse(r.animation),
  };
  // A panel needs something to read.
  return panel.points.length || panel.formula || panel.table || panel.diagram ? panel : null;
}

/**
 * Read a stored or AI-drafted sheet. Each panel, formula and trap is checked on its own, so one
 * bad part is dropped rather than losing the sheet; null when nothing usable is left.
 */
export function parseSummary(raw: unknown): SummarySheet | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const panels = (Array.isArray(r.panels) ? r.panels : [])
    .map(parsePanel)
    .filter((p): p is SummaryPanel => p !== null)
    .slice(0, MAX_PANELS);
  if (panels.length === 0) return null;
  const formulas = (Array.isArray(r.formulas) ? r.formulas : [])
    .map((f) => {
      const o = (f && typeof f === "object" ? f : {}) as Record<string, unknown>;
      const formula = optionalText(120).parse(o.formula);
      return formula ? { formula, use: optionalText(120).parse(o.use) ?? "" } : null;
    })
    .filter((f): f is SummaryFormula => f !== null)
    .slice(0, MAX_FORMULAS);
  const traps = (Array.isArray(r.traps) ? r.traps : [])
    .map((t) => {
      const o = (t && typeof t === "object" ? t : {}) as Record<string, unknown>;
      const body = optionalText(240).parse(o.text);
      return body ? { kind: o.kind === "asked" ? ("asked" as const) : ("trap" as const), text: body } : null;
    })
    .filter((t): t is SummaryTrap => t !== null)
    .slice(0, MAX_TRAPS);
  return { intro: optionalText(300).parse(r.intro) ?? "", panels, formulas, traps };
}

/** The stored shape (snake_case, as in the migration's comment). */
export function sheetToJson(sheet: SummarySheet): Record<string, unknown> {
  return {
    intro: sheet.intro,
    panels: sheet.panels.map((p) => ({
      title: p.title,
      color: p.color,
      section_code: p.sectionCode,
      points: p.points,
      formula: p.formula,
      table: p.table,
      diagram: p.diagram,
      animation: p.animation,
    })),
    formulas: sheet.formulas,
    traps: sheet.traps,
  };
}

/** Splits a point into plain and **bold** parts for display. */
export function boldParts(point: string): Array<{ text: string; bold: boolean }> {
  return point
    .split(/\*\*(.+?)\*\*/g)
    .map((part, i) => ({ text: part, bold: i % 2 === 1 }))
    .filter((p) => p.text.length > 0);
}

// ---- Admin text forms: one line per item, " | " between cells. ----

export function tableToText(table: SummaryTable | null): string {
  if (!table) return "";
  return [table.columns, ...table.rows].map((row) => row.join(" | ")).join("\n");
}

/** First line is the column names; each later line a row. */
export function tableFromText(value: string): SummaryTable | null {
  const lines = value
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.split("|").map((c) => c.trim()));
  if (lines.length < 2) return null;
  return Table.safeParse({ columns: lines[0], rows: lines.slice(1) }).data ?? null;
}

export function formulasToText(formulas: SummaryFormula[]): string {
  return formulas.map((f) => (f.use ? `${f.formula} | ${f.use}` : f.formula)).join("\n");
}

export function formulasFromText(value: string): SummaryFormula[] {
  return value
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const at = l.indexOf("|");
      return at === -1 ? { formula: l, use: "" } : { formula: l.slice(0, at).trim(), use: l.slice(at + 1).trim() };
    })
    .filter((f) => f.formula)
    .slice(0, MAX_FORMULAS);
}

export function trapsToText(traps: SummaryTrap[]): string {
  return traps.map((t) => `${t.kind === "asked" ? "Asked" : "Trap"}: ${t.text}`).join("\n");
}

/** "Trap: ..." or "Asked: ..." per line; a line without a label is a trap. */
export function trapsFromText(value: string): SummaryTrap[] {
  return value
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const m = l.match(/^(trap|asked|often asked)\s*:\s*(.*)$/i);
      return m ? { kind: /asked/i.test(m[1]) ? ("asked" as const) : ("trap" as const), text: m[2].trim() } : { kind: "trap" as const, text: l };
    })
    .filter((t) => t.text)
    .slice(0, MAX_TRAPS);
}

// ---- JSON Schema for structured AI output (nullable via anyOf, which every provider accepts). ----

const nullableString = { anyOf: [{ type: "string" }, { type: "null" }] } as const;

export const SUMMARY_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["intro", "panels", "formulas", "traps"],
  properties: {
    intro: { type: "string", description: "One sentence: what the chapter is about" },
    panels: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "color", "section_code", "points", "formula", "table", "diagram", "animation"],
        properties: {
          title: { type: "string" },
          color: { type: "string", enum: [...SUMMARY_COLORS] },
          section_code: { ...nullableString, description: "The section this panel sums up, e.g. 6.2" },
          points: { type: "array", items: { type: "string" } },
          formula: { ...nullableString, description: "The panel's one key formula, e.g. F = ma" },
          table: {
            anyOf: [
              {
                type: "object",
                additionalProperties: false,
                required: ["columns", "rows"],
                properties: {
                  columns: { type: "array", items: { type: "string" } },
                  rows: { type: "array", items: { type: "array", items: { type: "string" } } },
                },
              },
              { type: "null" },
            ],
          },
          diagram: {
            anyOf: [
              {
                type: "object",
                additionalProperties: false,
                required: ["kind", "title", "columns", "items"],
                properties: {
                  kind: { type: "string", enum: [...DIAGRAM_KINDS] },
                  title: { type: "string" },
                  columns: { anyOf: [{ type: "array", items: { type: "string" } }, { type: "null" }] },
                  items: {
                    type: "array",
                    items: {
                      type: "object",
                      additionalProperties: false,
                      required: ["emoji", "label", "detail"],
                      properties: { emoji: nullableString, label: { type: "string" }, detail: nullableString },
                    },
                  },
                },
              },
              { type: "null" },
            ],
          },
          animation: { anyOf: [{ type: "string", enum: [...ANIMATION_KEYS] }, { type: "null" }] },
        },
      },
    },
    formulas: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["formula", "use"],
        properties: { formula: { type: "string" }, use: { type: "string" } },
      },
    },
    traps: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["kind", "text"],
        properties: { kind: { type: "string", enum: ["trap", "asked"] }, text: { type: "string" } },
      },
    },
  },
} as const;
