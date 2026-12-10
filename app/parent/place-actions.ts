"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cleanPlace } from "@/lib/places/headers";
import { createServerSupabase } from "@/lib/supabase/server";

export type PlacesState = { error?: string; ok?: string };

/** Saves the family's city and each child's school (both optional; empty clears). */
export async function saveFamilyPlaces(_prev: PlacesState, form: FormData): Promise<PlacesState> {
  const supabase = await createServerSupabase();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) redirect("/login");
  const schools: { student_id: string; school: string }[] = [];
  for (const [key, value] of form.entries()) {
    const id = key.startsWith("school:") ? key.slice(7) : "";
    if (/^[0-9a-f-]{36}$/i.test(id)) schools.push({ student_id: id, school: cleanPlace(value, 120) });
  }
  const { error } = await supabase.rpc("set_family_places", {
    p_city: cleanPlace(form.get("city"), 60),
    p_schools: schools,
  });
  if (error) return { error: "Could not save. Try again." };
  revalidatePath("/dashboard");
  revalidatePath("/parent", "layout");
  return { ok: "Saved. Thank you." };
}

/** "Not now" on the one-time question: don't ask again. */
export async function skipFamilyPlaces(): Promise<void> {
  const supabase = await createServerSupabase();
  await supabase.rpc("skip_family_places");
  revalidatePath("/dashboard");
}
