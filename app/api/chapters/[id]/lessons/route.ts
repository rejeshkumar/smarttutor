import { z } from "zod";
import { ApiError, withErrors } from "@/lib/api/errors";
import { requireUserId } from "@/lib/auth/requireUser";
import { getChapterById } from "@/lib/curriculum/repository";
import { createServerSupabase } from "@/lib/supabase/server";

export const GET = withErrors(async (_req: Request, ctx: RouteContext<"/api/chapters/[id]/lessons">) => {
  const { id } = await ctx.params;
  const chapterId = z.uuid().parse(id);
  const supabase = await createServerSupabase();
  await requireUserId(supabase);
  const chapter = await getChapterById(supabase, chapterId);
  if (!chapter) throw new ApiError("not_found", "Chapter not found.");
  return Response.json({ chapter });
});
