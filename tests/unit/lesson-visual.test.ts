import { describe, expect, it } from "vitest";
import { LessonPageUpdate } from "@/lib/admin/validation";
import { ChapterDraft } from "@/lib/ai/chapter-draft";
import { parseVisual } from "@/lib/lesson/visual";

const steps = {
  kind: "steps",
  title: "Distillation",
  columns: null,
  items: [
    { emoji: "🔥", label: "Heat", detail: "The liquid boils" },
    { emoji: "❄️", label: "Cool", detail: null },
  ],
};

describe("parseVisual", () => {
  it("keeps a valid icon, diagram and animation", () => {
    const v = parseVisual({ icon: "⚗️", animation: "distillation", diagram: steps });
    expect(v?.icon).toBe("⚗️");
    expect(v?.animation).toBe("distillation");
    expect(v?.diagram?.items).toHaveLength(2);
  });

  it("drops unknown animations and text posing as an emoji", () => {
    const v = parseVisual({ icon: "<script>", animation: "rocket-launch", diagram: steps });
    expect(v?.icon).toBeNull();
    expect(v?.animation).toBeNull();
    expect(v?.diagram).not.toBeNull();
  });

  it("returns null for empty or malformed visuals", () => {
    expect(parseVisual(null)).toBeNull();
    expect(parseVisual({ icon: null, animation: null, diagram: null })).toBeNull();
    expect(parseVisual({ diagram: { kind: "pie", title: "x", items: [] } })).toBeNull();
  });

  it("needs column names for a comparison and keeps only two", () => {
    const compare = { ...steps, kind: "compare" };
    expect(parseVisual({ diagram: compare })).toBeNull();
    expect(parseVisual({ diagram: { ...compare, columns: ["Solution", "Suspension", "Colloid"] } })?.diagram?.columns).toEqual([
      "Solution",
      "Suspension",
    ]);
  });
});

describe("chapter draft visuals", () => {
  const page = { title: "P", teaching_text: "T", practical_example: null, activity: null, key_point: null, formula: null, printed_page_ref: null };
  const draft = (visual: unknown) => ({
    sections: [{ code: "1.1", title: "S", page_start: null, page_end: null, pages: [{ ...page, visual }] }],
    questions: [],
  });

  it("a bad diagram is dropped without failing the chapter", () => {
    const parsed = ChapterDraft.safeParse(draft({ icon: "🌱", diagram: { kind: "steps", title: "x", items: [] } }));
    expect(parsed.success).toBe(true);
    expect(parsed.data?.sections[0].pages[0].visual?.icon).toBe("🌱");
    expect(parsed.data?.sections[0].pages[0].visual?.diagram).toBeNull();
  });

  it("drafts from before visuals still parse", () => {
    const parsed = ChapterDraft.safeParse({ sections: [{ code: "1.1", title: "S", page_start: null, page_end: null, pages: [page] }], questions: [] });
    expect(parsed.success).toBe(true);
    expect(parsed.data?.sections[0].pages[0].visual).toBeNull();
  });
});

describe("lesson page form visual fields", () => {
  const base = { id: "11111111-1111-4111-8111-111111111111", title: "T", teachingText: "Text", status: "draft" };

  it("combines icon, animation and diagram JSON", () => {
    const r = LessonPageUpdate.safeParse({ ...base, visualIcon: "🧪", visualAnimation: "paper-chromatography", visualDiagram: JSON.stringify(steps) });
    expect(r.success).toBe(true);
    expect(r.data?.visual).toMatchObject({ icon: "🧪", animation: "paper-chromatography", diagram: { kind: "steps" } });
  });

  it("stores null when every picture field is empty", () => {
    const r = LessonPageUpdate.safeParse({ ...base, visualIcon: "", visualAnimation: "", visualDiagram: "" });
    expect(r.data?.visual).toBeNull();
  });

  it("explains broken diagram JSON", () => {
    const r = LessonPageUpdate.safeParse({ ...base, visualDiagram: "{ not json" });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].message).toMatch(/valid JSON/);
  });
});
