import { z } from "zod";

export const ProgressInput = z.object({
  studentId: z.uuid(),
  lessonPageId: z.uuid(),
  completionStatus: z.enum(["in_progress", "completed"]).default("in_progress"),
  lastPosition: z
    .object({
      scrollRatio: z.number().min(0).max(1).optional(),
      audioMs: z.number().int().min(0).optional(),
    })
    .strict()
    .default({}),
});

export type ProgressInput = z.infer<typeof ProgressInput>;

export const StudentInput = z.object({
  displayName: z.string().trim().min(1, "Enter a name").max(60),
  gradeLevel: z.enum(["6", "7", "8", "9", "10", "11", "12"]),
});

/** Active time on one lesson page, sent in small batches by the lesson player. */
export const LearningTimeInput = z.object({
  studentId: z.uuid(),
  lessonPageId: z.uuid(),
  seconds: z.number().int().min(1).max(120),
});
