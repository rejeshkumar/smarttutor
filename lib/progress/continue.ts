import { completionRatio, pickResumePage, type ProgressRef } from "@/lib/progress/resume";

// What the dashboard's "Continue" card points at: the chapter the learner touched last, at the
// page the lesson player will reopen. A finished chapter hands over to the next unfinished one
// in the same subject. Pure, so it is unit-tested.

export type ContinueChapter = {
  id: string;
  slug: string;
  number: number;
  title: string;
  subjectId: string;
  subject: string;
  sections: { id: string; code: string; title: string; pages: { id: string }[] }[];
};

export type ContinueProgress = ProgressRef & { chapterId: string };

export type ContinueTarget = {
  chapter: Pick<ContinueChapter, "slug" | "number" | "title" | "subjectId" | "subject">;
  /** False when the learner has not opened this chapter yet. */
  started: boolean;
  sectionCode: string;
  sectionTitle: string;
  /** 1-based page number within the chapter, and the chapter's page count. */
  pageNumber: number;
  pageCount: number;
  /** Pages left in this section after the current one, before its quick check. */
  pagesLeftInSection: number;
  pct: number;
};

function pagesOf(chapter: ContinueChapter) {
  let order = 0;
  return chapter.sections.flatMap((s) => s.pages.map((p) => ({ id: p.id, sectionId: s.id, order: order++ })));
}

export function pickContinue(chapters: ContinueChapter[], progress: ContinueProgress[]): ContinueTarget | null {
  const withPages = chapters.filter((c) => pagesOf(c).length > 0);
  if (withPages.length === 0) return null;

  const known = new Set(withPages.map((c) => c.id));
  const relevant = progress.filter((p) => known.has(p.chapterId));
  const ratio = (c: ContinueChapter) =>
    completionRatio(
      pagesOf(c),
      relevant.filter((p) => p.chapterId === c.id),
    );

  let chapter: ContinueChapter;
  if (relevant.length === 0) {
    chapter = withPages[0];
  } else {
    const latest = relevant.reduce((a, b) => (Date.parse(b.lastSeenAt) > Date.parse(a.lastSeenAt) ? b : a));
    chapter = withPages.find((c) => c.id === latest.chapterId)!;
    if (ratio(chapter) === 1) {
      const sameSubject = withPages.filter((c) => c.subjectId === chapter.subjectId);
      const after = sameSubject.slice(sameSubject.indexOf(chapter) + 1);
      const next = [...after, ...sameSubject].find((c) => ratio(c) < 1);
      if (!next) return null; // every chapter in this subject is done
      chapter = next;
    }
  }

  const pages = pagesOf(chapter);
  const own = relevant.filter((p) => p.chapterId === chapter.id);
  const pageId = pickResumePage(pages, own) ?? pages[0].id;
  const page = pages.find((p) => p.id === pageId)!;
  const section = chapter.sections.find((s) => s.id === page.sectionId)!;
  const indexInSection = section.pages.findIndex((p) => p.id === pageId);

  return {
    chapter: {
      slug: chapter.slug,
      number: chapter.number,
      title: chapter.title,
      subjectId: chapter.subjectId,
      subject: chapter.subject,
    },
    started: own.length > 0,
    sectionCode: section.code,
    sectionTitle: section.title,
    pageNumber: page.order + 1,
    pageCount: pages.length,
    pagesLeftInSection: section.pages.length - indexInSection - 1,
    pct: Math.round(ratio(chapter) * 100),
  };
}
