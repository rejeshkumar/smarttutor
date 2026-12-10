import { describe, expect, it } from "vitest";
import {
  defaultSets,
  findPapers,
  findSchemes,
  formatSetCode,
  groupRepeats,
  isEnglishPaperFile,
  marksText,
  paperSetCode,
  schemeFor,
  schemeRegion,
  yearsText,
} from "@/lib/board/papers";

// Real file names from CBSE's zips (2022-2026).
const SCIENCE_2025 = [
  "086_Science/",
  "086_Science/31 (B)_Science for Visually Impaired Candidates.pdf",
  "086_Science/31-1-1_Science.pdf",
  "086_Science/31-1-2_Science.pdf",
  "086_Science/31-1-3_Science.pdf",
  "086_Science/31-2-1_Science.pdf",
  "086_Science/31-2-2_Science.pdf",
  "086_Science/31-6-3_Science.pdf",
];
const SCIENCE_2023 = [
  "SCIENCE/31_4_1_ Science.pdf",
  "SCIENCE/31_B_5_Science for VI.pdf",
  "SCIENCE/41_2_1_Science punjabi version.pdf",
  "SCIENCE/47-4-1 Science Urdu version.pdf",
];
const SCHEMES_SCIENCE_2025 = [
  "Science/086 Science (English Medium)/X_086_31-1-1 to 3 Science_MS.pdf",
  "Science/086 Science (English Medium)/X_086_31-2-1 to 3_Science_MS.pdf",
  "Science/086 Science (English Medium)/X_086_31-B_Science_MS.pdf",
  "Science/086 Science (English Medium)/X_086_31_3-1 to 3_Science_MS.pdf",
  "Science/086 Science (English Medium)/X_086_31_6-1 to 3_Science_MS.pdf",
  "Science/086 Science (Hindi Medium)/X_086_31-2-1 to 3_Science_HINDI_Med.pdf",
];
const SCHEMES_MATHS_2025 = [
  "Math/041 Mathematics Standard/X_MS_041_Mathematics Standard _30-4-1_2024-25_.pdf",
  "Math/041 Mathematics Standard/X_MS_041_Mathematics Standard_30 (B)_2024-25.pdf",
  "Math/041 Mathematics Standard/X_MS_041_Mathematics Standard_30-1-2_2024-25.pdf",
  "Math/241 Mathematics Basic/X_241_Mathematics Basic_MS_430_1_1.pdf",
];

describe("board paper files", () => {
  it("skips other languages and papers for visually impaired candidates", () => {
    expect(isEnglishPaperFile("086_Science/31-1-1_Science.pdf")).toBe(true);
    expect(isEnglishPaperFile("086_Science/31 (B)_Science for Visually Impaired Candidates.pdf")).toBe(false);
    expect(isEnglishPaperFile("SCIENCE/31_B_5_Science for VI.pdf")).toBe(false);
    expect(isEnglishPaperFile("SCIENCE/47-4-1 Science Urdu version.pdf")).toBe(false);
    expect(isEnglishPaperFile("Sceince Hindi/science (Hindi) set 1.pdf")).toBe(false);
    expect(isEnglishPaperFile("086_Science/")).toBe(false);
    expect(isEnglishPaperFile("Sceince Hindi/.science (Blind hindi).pdf")).toBe(false);
  });

  it("reads set codes from paper names", () => {
    expect(paperSetCode("31-1-1_Science.pdf")).toEqual({ series: 31, region: 1, set: 1 });
    expect(paperSetCode("SCIENCE/31_4_1_ Science.pdf")).toEqual({ series: 31, region: 4, set: 1 });
    expect(paperSetCode("30-2-3_Mathematics Standard.pdf")).toEqual({ series: 30, region: 2, set: 3 });
    expect(paperSetCode("Science.pdf")).toBeNull();
  });

  it("finds English papers in set order", () => {
    const papers = findPapers([...SCIENCE_2025, ...SCIENCE_2023]);
    expect(papers.map((p) => formatSetCode(p.setCode))).toEqual([
      "31/1/1", "31/1/2", "31/1/3", "31/2/1", "31/2/2", "31/4/1", "31/6/3",
    ]);
    expect([...defaultSets(papers)]).toEqual(["31/1/1", "31/2/1", "31/4/1", "31/6/3"]);
  });

  it("reads the region of marking schemes, whatever the year's naming", () => {
    expect(schemeRegion("X_086_31-1-1 to 3 Science_MS.pdf", 31)).toEqual({ region: 1, set: null });
    expect(schemeRegion("X_086_31_3-1 to 3_Science_MS.pdf", 31)).toEqual({ region: 3, set: null });
    expect(schemeRegion("X_MS_041_Mathematics Standard_30-1-2_2024-25.pdf", 30)).toEqual({ region: 1, set: 2 });
    expect(schemeRegion("X_086 Set-1 (31.1.1 to 31.1.3) in  ENGLISH.pdf", 31)).toEqual({ region: 1, set: null });
    expect(schemeRegion("Revised MS X_086_31.4 ALL ENGLISH.pdf", 31)).toEqual({ region: 4, set: null });
    expect(schemeRegion("X-086-31-4 -MS-UNSIGNED ALL SET....pdf", 31)).toEqual({ region: 4, set: null });
    expect(schemeRegion("science (English) set no. 1.pdf", 31)).toEqual({ region: 1, set: null });
    expect(schemeRegion("science(eng.)set 3.pdf", 31)).toEqual({ region: 3, set: null });
    expect(schemeRegion("X_086_31_2_MS UNSIGNED (1).pdf", 31)).toEqual({ region: 2, set: null });
    expect(schemeRegion("X_241_Mathematics Basic_MS_430_1_1.pdf", 30)).toBeNull();
  });

  it("pairs each paper with its scheme", () => {
    const schemes = findSchemes(SCHEMES_SCIENCE_2025, 31);
    expect(schemes.map((s) => s.region)).toEqual([1, 2, 3, 6]);
    expect(schemeFor({ series: 31, region: 2, set: 3 }, schemes)?.name).toContain("31-2-1 to 3_Science_MS");
    expect(schemeFor({ series: 31, region: 4, set: 1 }, schemes)).toBeNull();

    const maths = findSchemes(SCHEMES_MATHS_2025, 30);
    expect(schemeFor({ series: 30, region: 1, set: 2 }, maths)?.name).toContain("30-1-2");
    expect(schemeFor({ series: 30, region: 4, set: 1 }, maths)?.name).toContain("30-4-1");
  });
});

describe("repeated board questions", () => {
  const q = (prompt: string, year: number, marks = 2, setCode = "31/1/1") => ({
    prompt,
    marks,
    year,
    exam: "main",
    setCode,
    questionNumber: "5",
  });

  it("shows a repeated question once with every year", () => {
    const groups = groupRepeats([
      q("State two differences between arteries and veins.", 2023),
      q("State two differences between arteries and veins.", 2025, 2, "31/2/1"),
      q("State any two differences between the arteries and veins.", 2024),
      q("State two differences between arteries and veins.", 2024, 3),
      q("Why is the ozone layer important?", 2025),
    ]);
    expect(groups).toHaveLength(3);
    expect(groups[0].question.year).toBe(2025);
    expect(groups[0].asked.map((a) => a.year)).toEqual([2025, 2024, 2023]);
    expect(yearsText(groups[0].asked)).toBe("2025, 2024 and 2023");
    expect(groups[1].question.marks).toBe(3);
  });

  it("formats marks and years", () => {
    expect(marksText(1)).toBe("1");
    expect(marksText(0.5)).toBe("½");
    expect(marksText(2.5)).toBe("2½");
    expect(yearsText([{ year: 2024, exam: "main", setCode: "31/1/1", questionNumber: "1" }])).toBe("2024");
  });
});
