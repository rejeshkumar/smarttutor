// Admins can look at any class the way a learner sees it, and at subjects that are not published
// yet. The choice lives in two cookies, but only takes effect for an admin (see ./preview.ts).

export const PREVIEW_GRADE_COOKIE = "st_preview_grade";
export const PREVIEW_DRAFTS_COOKIE = "st_preview_drafts";
export const PREVIEW_GRADES = ["6", "7", "8", "9", "10", "11", "12"] as const;

export type AdminPreview = {
  /** The class an admin chose to view, or null for their learner's own class. */
  grade: string | null;
  /** Also list subjects that are still in draft or review. */
  drafts: boolean;
};

export function parsePreview(grade: string | undefined, drafts: string | undefined): AdminPreview {
  return {
    grade: grade && (PREVIEW_GRADES as readonly string[]).includes(grade) ? grade : null,
    drafts: drafts === "1",
  };
}
