import { describe, expect, it } from "vitest";
import { ncertBook } from "@/lib/ncert/catalogue";
import { BANK_BOOKS, bankChapter } from "@/lib/papers/bank";
import { points } from "@/lib/papers/bank/define";
import { bankFits } from "@/lib/papers/bank-fit";
import { PAPER_SIZES, blueprintFor, planSlots, type PaperChapter, type PaperSize, type Slot } from "@/lib/papers/blueprint";
import { bankCounts, countUsed, paperFromBank, type BankSource } from "@/lib/papers/from-bank";
import { isWrittenKey, markedAtHome, paperMarks, parseKey, parsePaper, settleHomeMarks } from "@/lib/papers/paper";
import { planScience, scienceChapter } from "@/lib/papers/science";

/** The live books' chapter titles, by class and subject. */
const TITLES: Record<string, string[]> = {
  "9 maths": [
    "Orienting Yourself: The Use of Coordinates",
    "Introduction to Linear Polynomials",
    "The World of Numbers",
    "Exploring Algebraic Identities",
    "I’m Up and Down, and Round and Round",
    "Measuring Space: Perimeter and Area",
    "The Mathematics of Maybe: Introduction to Probability",
    "Predicting What Comes Next: Exploring Sequences and Progressions",
    "Propositions and their Converses",
    "How Quantities Combine: Understanding Data",
    "The World of Algorithms",
    "Quadrilaterals",
    "Two Variables, One Line",
    "Math of Space: Surface Area and Volume",
  ],
  "9 science": [
    "Exploration: Entering the World of Secondary Science",
    "Cell: The Building Block of Life",
    "Tissues in Action",
    "Describing Motion Around Us",
    "Exploring Mixtures and their Separation",
    "How Forces Affect Motion",
    "Work, Energy, and Simple Machines",
    "Journey Inside the Atom",
    "Atomic Foundations of Matter",
    "Sound Waves: Characteristics and Applications",
    "Reproduction: How Life Continues",
    "Patterns in Life: Diversity and Classification",
    "Earth as a System: Energy, Matter, and Life",
  ],
  "10 maths": ncertBook("class-10-maths")!.chapters.map((c) => c.title),
  "10 science": ncertBook("class-10-science")!.chapters.map((c) => c.title),
};
const BOOKS = BANK_BOOKS.map((b) => ({ ...b, titles: TITLES[`${b.grade} ${b.style}`] }));
const chaptersOf = (grade: string, style: string): PaperChapter[] => TITLES[`${grade} ${style}`].map((title, i) => ({ id: `${style}${i + 1}`, number: i + 1, title }));

/** A repeatable random number generator, so a failing paper can be made again. */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function setUp(grade: string, style: "maths" | "science", picked: PaperChapter[], size: PaperSize): { slots: Slot[]; sources: BankSource[]; fits: boolean } {
  const slots = style === "science" ? planScience(size, picked, grade).slots : planSlots(blueprintFor(size), picked, grade);
  const sources = picked.map((c) => ({
    ...bankChapter(grade, style, c.title)!,
    id: c.id,
    number: c.number,
    group: style === "science" ? scienceChapter(grade, c.title).discipline : style,
  }));
  return { slots, sources, fits: bankFits(slots, sources.map((s) => ({ id: s.id, group: s.group, counts: bankCounts(s.bank) }))) };
}

describe.each(BOOKS)("saved questions: Class $grade $style", (book) => {
  it("has a chapter for every chapter of the live book, in order", () => {
    expect(book.titles.map((t) => bankChapter(book.grade, book.style, t)?.code)).toEqual(book.titles.map((_, i) => `${book.code}-${i + 1}`));
  });

  it.each(book.chapters.map((c, i) => [book.titles[i], c] as const))("%s: questions are well formed", (_, c) => {
    for (const m of c.mcq) {
      expect(new Set(m.options.map((o) => o.toLowerCase())).size, m.prompt).toBe(4);
      expect(m.explanation.length, m.prompt).toBeGreaterThan(5);
    }
    for (const m of [...c.mcq, ...c.ar]) expect(m.explanation).not.toMatch(/\boption \(?[a-d]\)?\b/i);
    for (const m of c.mcq) for (const o of m.options) expect(o, m.prompt).not.toMatch(/all of (the above|these)|none of (the above|these)|both \(?[a-d]\)? and/i);
    const add = (q: { points: Array<{ marks: number }> }) => q.points.reduce((n, p) => n + p.marks, 0);
    for (const q of c.two) expect(add(q), q.prompt).toBe(2);
    for (const q of c.three) expect(add(q), q.prompt).toBe(3);
    for (const q of c.five) expect(add(q), q.prompt).toBe(5);
    for (const s of c.cases) expect([s.i, s.ii, s.iii, s.iiiOr].map(add), s.title).toEqual([1, 1, 2, 2]);
    // The paper has no pictures.
    const text = JSON.stringify([c.mcq, c.ar, c.two, c.three, c.five, c.cases]);
    expect(text).not.toMatch(/given figure|figure below|shown below|in the figure/i);
    const prompts = [...c.mcq, ...c.two, ...c.three, ...c.five].map((q) => q.prompt);
    expect(new Set(prompts).size).toBe(prompts.length);
  });

  it("one chapter is enough for 25 and 50 marks, and two 25-mark papers don't repeat a question", () => {
    for (const c of chaptersOf(book.grade, book.style)) {
      expect(setUp(book.grade, book.style, [c], 50).fits, c.title).toBe(true);
      const { slots, sources, fits } = setUp(book.grade, book.style, [c], 25);
      expect(fits, c.title).toBe(true);
      const first = paperFromBank(slots, sources, new Map(), seeded(1))!;
      const second = paperFromBank(slots, sources, countUsed([first.paper].map((p) => ({ bank: p.bank }))), seeded(2))!;
      const kinds = second.paper.bank!.filter((id) => first.paper.bank!.includes(id));
      // Only kinds whose pool is smaller than two papers need may come back.
      for (const id of kinds) {
        const kind = id.split("-")[2] as keyof ReturnType<typeof bankCounts>;
        const needed = first.paper.bank!.filter((x) => x.includes(`-${kind}-`)).length * 2;
        expect(bankCounts(sources[0].bank)[kind], `${c.title}: ${id}`).toBeLessThan(needed);
      }
    }
  });

  it("makes whole-book papers of every size that add up and have a full answer key", () => {
    for (const size of PAPER_SIZES) {
      const { slots, sources, fits } = setUp(book.grade, book.style, chaptersOf(book.grade, book.style), size);
      expect(fits).toBe(true);
      for (let seed = 1; seed <= 20; seed++) {
        const made = paperFromBank(slots, sources, new Map(), seeded(seed))!;
        // As it is read back from the database.
        const paper = parsePaper(JSON.parse(JSON.stringify(made.paper)));
        const key = parseKey(JSON.parse(JSON.stringify(made.key)));
        expect(paperMarks(paper.items)).toBe(size);
        expect(new Set(paper.bank).size).toBe(paper.bank!.length);
        expect(Object.keys(key).sort()).toEqual(paper.items.map((i) => i.id).sort());
        for (const i of paper.items) {
          const k = key[i.id];
          if (i.kind !== "written") continue;
          expect(isWrittenKey(k) && (k.or !== null) === (i.or_prompt !== null)).toBe(true);
        }
      }
    }
  });
});

describe("paperFromBank", () => {
  const [c1] = chaptersOf("9", "maths");
  it("shuffles the options and keeps the key on the right one", () => {
    const { slots, sources } = setUp("9", "maths", [c1], 25);
    const places = new Set<number>();
    for (let seed = 1; seed <= 30; seed++) {
      const { paper, key } = paperFromBank(slots, sources, new Map(), seeded(seed))!;
      for (const i of paper.items.filter((x) => x.kind === "mcq")) {
        const k = key[i.id];
        if (isWrittenKey(k)) throw new Error("wrong key");
        places.add(k.correct_option);
        const source = sources[0].bank.mcq.find((m) => m.prompt === i.prompt)!;
        expect(i.options![k.correct_option]).toBe(source.options[0]);
      }
    }
    expect(places).toEqual(new Set([0, 1, 2, 3]));
  });
  it("says no to a paper one chapter can't fill, in the maker and in the server alike", () => {
    const { slots, sources, fits } = setUp("9", "maths", [c1], 80);
    expect(fits).toBe(false);
    expect(paperFromBank(slots, sources, new Map())).toBeNull();
  });
  it("has no saved chapter for other classes, so those papers are still written by AI", () => {
    expect(bankChapter("8", "maths", "Linear Equations in One Variable")).toBeNull();
    expect(bankChapter("9", "maths", "A chapter we don't know")).toBeNull();
  });
});

describe("Maths Basic and Standard", () => {
  const all = chaptersOf("10", "maths");
  const harder = (id: string) => {
    const [, chapter, kind, n] = id.split("-");
    const stretch = bankChapter("10", "maths", all[Number(chapter) - 1].title)!.bank.stretch!;
    return stretch[kind as keyof typeof stretch]?.includes(Number(n)) ?? false;
  };
  it("marks only questions that exist as harder, and leaves direct ones of every kind", () => {
    for (const c of all) {
      const { bank } = bankChapter("10", "maths", c.title)!;
      for (const kind of ["mcq", "ar", "two", "three", "five"] as const) {
        const numbers = bank.stretch![kind]!;
        expect(numbers.every((n) => n >= 1 && n <= bank[kind].length), `${c.title} ${kind}`).toBe(true);
        expect(numbers.length, `${c.title} ${kind}`).toBeLessThan(bank[kind].length);
      }
    }
  });
  it("a first Basic paper on the whole book has no harder question; Standard papers do", () => {
    const { slots, sources } = setUp("10", "maths", all, 80);
    const count = (level: "basic" | "standard", seed: number) => paperFromBank(slots, sources, new Map(), seeded(seed), level)!.paper.bank!.filter(harder).length;
    const seeds = Array.from({ length: 20 }, (_, i) => i + 1);
    expect(seeds.map((s) => count("basic", s))).toEqual(seeds.map(() => 0));
    expect(seeds.every((s) => count("standard", s) > 0)).toBe(true);
  });
  it("Basic still fills a 50-mark paper on one chapter, using the harder questions at the end", () => {
    const { slots, sources } = setUp("10", "maths", [all[0]], 50);
    expect(paperFromBank(slots, sources, new Map(), seeded(1), "basic")).not.toBeNull();
  });
});

describe("marking at home", () => {
  const scheme = points("½ Formula | 1 Substitution | ½ Answer");
  const item = (id: string, or: string | null = null) => ({
    id, number: 1, part: null, section: "B" as const, kind: "written" as const, marks: 2, chapter: 1, prompt: "p", options: null, or_prompt: or,
  });
  const key = {
    q1: { model_answer: "m", marking_points: scheme, or: null },
    q2: { model_answer: "m", marking_points: scheme, or: { model_answer: "o", marking_points: points("2 All of it") } },
    q3: { model_answer: "m", marking_points: scheme, or: null },
    q4: { model_answer: "m", marking_points: scheme, or: null },
  };
  it("holds each step to its marks, uses the OR scheme when chosen, and gives blanks 0", () => {
    const marking = settleHomeMarks(
      { items: [item("q1"), item("q2", "or"), item("q3"), item("q4")] },
      key,
      { q1: "my answer", q2: "other", "q2#or": "B", q3: "" },
      { q4: ["photo.jpg"] },
      { q1: [5, 0.5, -1], q2: [1.5], q3: [0.5, 1, 0.5], q4: [0.5, 1, 0.5], q9: [2] },
    );
    expect(Object.fromEntries(Object.entries(marking).map(([id, m]) => [id, m.awarded]))).toEqual({ q1: 1, q2: 1.5, q3: 0, q4: 2 });
    expect(markedAtHome(marking)).toBe(true);
  });
  it("AI marks are not home marks", () => {
    expect(markedAtHome({ q1: { awarded: 1, points: [], feedback: null } })).toBe(false);
    expect(markedAtHome({})).toBe(false);
  });
  it("catches a badly written scheme", () => {
    expect(() => points("Formula | 1 Answer")).toThrow();
  });
});
