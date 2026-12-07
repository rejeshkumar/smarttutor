import { z } from "zod";
import { verifyUnsubscribeToken } from "@/lib/email/unsubscribe";
import { createAdminSupabase } from "@/lib/supabase/admin";

/** Turns weekly emails off for a family. Used by the unsubscribe page and by one-click mail clients. */
export async function POST(req: Request) {
  const url = new URL(req.url);
  const familyId = z.uuid().safeParse(url.searchParams.get("f"));
  const token = url.searchParams.get("t") ?? "";
  if (!familyId.success || !verifyUnsubscribeToken(familyId.data, token)) {
    return Response.json({ error: "invalid link" }, { status: 400 });
  }
  const admin = createAdminSupabase();
  if (!admin) return Response.json({ error: "not configured" }, { status: 503 });
  const { error } = await admin.from("families").update({ weekly_email: false }).eq("id", familyId.data);
  if (error) return Response.json({ error: "could not update" }, { status: 500 });
  if (req.headers.get("accept")?.includes("text/html")) {
    return Response.redirect(new URL("/unsubscribe?done=1", url.origin), 303);
  }
  return Response.json({ ok: true });
}
