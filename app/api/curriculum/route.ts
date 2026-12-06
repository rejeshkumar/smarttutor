import { z } from "zod";
import { withErrors } from "@/lib/api/errors";
import { requireUserId } from "@/lib/auth/requireUser";
import { listCurriculum } from "@/lib/curriculum/repository";
import { createServerSupabase } from "@/lib/supabase/server";

const Query = z.object({
  grade: z.string().max(4).optional(),
  subject: z.string().max(40).optional(),
});

export const GET = withErrors(async (req: Request) => {
  const supabase = await createServerSupabase();
  await requireUserId(supabase);
  const params = Object.fromEntries(new URL(req.url).searchParams);
  const filters = Query.parse(params);
  return Response.json({ curriculum: await listCurriculum(supabase, filters) });
});
