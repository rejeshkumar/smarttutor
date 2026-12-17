import { describe, expect, it, vi } from "vitest";
import {
  boldParts,
  formulasFromText,
  formulasToText,
  parseSummary,
  sheetToJson,
  tableFromText,
  tableToText,
  trapsFromText,
  trapsToText,
  SUMMARY_JSON_SCHEMA,
} from "@/lib/lesson/summary";

vi.mock("server-only", () => ({}));

const sheet = {
  intro: "Nerves and hormones keep the body in control.",
  panels: [
    {
      title: "Reflex arc",
      color: "pink",
      section_code: "6.1",
      points: ["A quick, **automatic** response.", "  ", "Handled by the **spinal cord**."],
      formula: null,
      table: null,
      diagram: {
        kind: "steps",
        title: "Reflex arc",
        columns: null,
        items: [
          { emoji: null, label: "Receptor", detail: null },
          { emoji: null, label: "Sensory neuron", detail: null },
          { emoji: null, label: "Relay neuron", detail: null },
        ],
      },
      animation: "nerve-impulse",
    },
    {
      title: "Hormones in animals",
      color: "orange",
      section_code: null,
      points: [],
      formula: null,
      table: { columns: ["Gland", "Hormone"], rows: [["Thyroid", "Thyroxin", "extra"], ["Pancreas"]] },
      diagram: null,
      animation: "not-an-animation",
    },
  ],
  formulas: [{ formula: "F = ma", use: "Force" }, { formula: "", use: "nothing" }],
  traps: [{ kind: "trap", text: "Reflexes skip the brain." }, { kind: "asked", text: "Draw a neuron." }],
};

describe("parseSummary", () => {
  it("keeps panels, cleans points and pads table rows", () => {
    const s = parseSummary(sheet)!;
    expect(s.panels).toHaveLength(2);
    expect(s.panels[0].points).toEqual(["A quick, **automatic** response.", "Handled by the **spinal cord**."]);
    expect(s.panels[0].sectionCode).toBe("6.1");
    expect(s.panels[0].diagram?.items).toHaveLength(3);
    expect(s.panels[0].animation).toBe("nerve-impulse");
    expect(s.panels[1].table).toEqual({ columns: ["Gland", "Hormone"], rows: [["Thyroid", "Thyroxin"], ["Pancreas", ""]] });
    expect(s.panels[1].animation).toBeNull();
    expect(s.formulas).toEqual([{ formula: "F = ma", use: "Force" }]);
    expect(s.traps.map((t) => t.kind)).toEqual(["trap", "asked"]);
  });

  it("drops panels with nothing to read and unknown colours", () => {
    const s = parseSummary({ panels: [{ title: "Empty", points: [] }, { title: "Ok", color: "gold", points: ["x"] }] })!;
    expect(s.panels).toHaveLength(1);
    expect(s.panels[0].color).toBe("slate");
    expect(parseSummary({ panels: [{ title: "", points: ["x"] }] })).toBeNull();
    expect(parseSummary(null)).toBeNull();
    expect(parseSummary([])).toBeNull();
  });

  it("round-trips through the stored shape", () => {
    const s = parseSummary(sheet)!;
    expect(parseSummary(sheetToJson(s))).toEqual(s);
  });

  it("asks the AI for every field it reads", () => {
    const panel = SUMMARY_JSON_SCHEMA.properties.panels.items;
    expect([...panel.required].sort()).toEqual(Object.keys(panel.properties).sort());
  });
});

describe("boldParts", () => {
  it("splits **bold** words", () => {
    expect(boldParts("Handled by the **spinal cord**, not the **brain**.")).toEqual([
      { text: "Handled by the ", bold: false },
      { text: "spinal cord", bold: true },
      { text: ", not the ", bold: false },
      { text: "brain", bold: true },
      { text: ".", bold: false },
    ]);
    expect(boldParts("no stars")).toEqual([{ text: "no stars", bold: false }]);
  });
});

describe("admin text forms", () => {
  it("reads tables, formulas and traps back", () => {
    const table = { columns: ["Gland", "Hormone"], rows: [["Thyroid", "Thyroxin"]] };
    expect(tableFromText(tableToText(table))).toEqual(table);
    expect(tableFromText("Only a header")).toBeNull();
    const formulas = [{ formula: "F = ma", use: "Force" }, { formula: "p = mv", use: "" }];
    expect(formulasFromText(formulasToText(formulas))).toEqual(formulas);
    const traps = [{ kind: "trap" as const, text: "A" }, { kind: "asked" as const, text: "B" }];
    expect(trapsFromText(trapsToText(traps))).toEqual(traps);
    expect(trapsFromText("No label here\nOften asked: Why?")).toEqual([
      { kind: "trap", text: "No label here" },
      { kind: "asked", text: "Why?" },
    ]);
  });
});

describe("readSummaryReply", () => {
  it("drops section codes and animations that aren't in the chapter", async () => {
    const { readSummaryReply } = await import("@/lib/ai/summary");
    const s = readSummaryReply(sheet, [{ code: "6.2", title: "Brain", pages: [] }], ["inertia"]);
    expect(s.panels[0].sectionCode).toBeNull();
    expect(s.panels[0].animation).toBeNull();
  });

  it("refuses a sheet with fewer than two panels", async () => {
    const { readSummaryReply } = await import("@/lib/ai/summary");
    expect(() => readSummaryReply({ panels: [sheet.panels[0]] }, [], [])).toThrow(/incomplete/);
  });

  it("writes the instructions from the lessons", async () => {
    const { summaryInstructions } = await import("@/lib/ai/summary");
    const text = summaryInstructions(
      { board: "CBSE", grade: "10", subject: "Science", textbook: "Science", chapterNumber: 6, chapterTitle: "Control and Coordination" },
      [{ code: "6.1", title: "Animals: nervous system", pages: [{ title: "Neurons", text: "A neuron has dendrites.", keyPoint: "Neurons carry impulses", formula: null }] }],
      ["nerve-impulse"],
    );
    expect(text).toContain("Section 6.1: Animals: nervous system");
    expect(text).toContain("Key point: Neurons carry impulses");
    expect(text).toContain("- nerve-impulse:");
  });
});
