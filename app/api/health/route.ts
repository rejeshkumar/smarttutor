import { connection } from "next/server";
import { createAdminSupabase } from "@/lib/supabase/admin";

/**
 * Health check for an uptime monitor: GET /api/health returns 200 {"ok":true} when the app is up
 * and can reach the database, or 503 when it can't. Public; returns no data and no settings.
 */
export async function GET() {
  await connection();
  const started = Date.now();
  let database = false;
  try {
    const admin = createAdminSupabase();
    if (admin) {
      // A one-row read proves the database answers. The row itself is thrown away.
      const { error } = await Promise.race([
        admin.from("curriculum_versions").select("id").limit(1),
        new Promise<{ error: Error }>((resolve) => setTimeout(() => resolve({ error: new Error("timed out after 5 s") }), 5000)),
      ]);
      database = !error;
      if (error) console.error("health: database check failed", error.message);
    } else {
      console.error("health: SUPABASE_SECRET_KEY is not set, so the database can't be checked");
    }
  } catch (e) {
    console.error("health: database check failed", e);
  }
  return Response.json(
    { ok: database, database: database ? "up" : "down", ms: Date.now() - started },
    { status: database ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
