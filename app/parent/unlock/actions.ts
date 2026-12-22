"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { forgetUnlock, gateToken, rememberUnlock, requireParentOpen } from "@/lib/parent/gate";
import { missMessage, pinOk, pinTooEasy, safeNext } from "@/lib/parent/pin";
import { createServerSupabase } from "@/lib/supabase/server";

export type PinFormState = { error?: string; ok?: string };
type Reply = { status?: string; token?: string; left?: number };

async function signedIn() {
  const supabase = await createServerSupabase();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) redirect("/login");
  return supabase;
}

const text = (form: FormData, name: string) => String(form.get(name) ?? "");

export async function unlockParent(_prev: PinFormState, form: FormData): Promise<PinFormState> {
  const pin = text(form, "pin");
  if (!pinOk(pin)) return { error: "Type your 4-number PIN." };
  const supabase = await signedIn();
  const { data, error } = await supabase.rpc("unlock_parent", { p_pin: pin });
  if (error) return { error: missMessage("error", null) };
  const reply = (data ?? {}) as Reply;
  if (reply.status === "ok" && reply.token) await rememberUnlock(reply.token);
  else if (reply.status !== "no_pin") return { error: missMessage(reply.status ?? "", reply.left ?? null) };
  redirect(safeNext(form.get("next")));
}

/** Sets a new PIN with the account password. Also the way back in after forgetting it. */
async function savePin(form: FormData): Promise<PinFormState> {
  const pin = text(form, "pin");
  if (!pinOk(pin)) return { error: "Choose a PIN of 4 numbers." };
  if (pinTooEasy(pin)) return { error: "That PIN is easy to guess. Choose another." };
  if (pin !== text(form, "again")) return { error: "The two PINs are different. Type them again." };
  const supabase = await signedIn();
  const { data, error } = await supabase.rpc("set_parent_pin", { p_pin: pin, p_password: text(form, "password") });
  if (error) return { error: missMessage("error", null) };
  const reply = (data ?? {}) as Reply;
  if (reply.status !== "ok") return { error: missMessage(reply.status ?? "", reply.left ?? null) };
  if (reply.token) await rememberUnlock(reply.token);
  return { ok: "Your PIN is set." };
}

export async function setPin(_prev: PinFormState, form: FormData): Promise<PinFormState> {
  const state = await savePin(form);
  if (state.ok) revalidatePath("/parent", "layout");
  return state;
}

export async function resetPin(_prev: PinFormState, form: FormData): Promise<PinFormState> {
  const state = await savePin(form);
  if (state.error) return state;
  redirect(safeNext(form.get("next")));
}

export async function removePin(_prev: PinFormState, form: FormData): Promise<PinFormState> {
  const supabase = await signedIn();
  await requireParentOpen(supabase, "/parent/settings");
  // The database takes null to mean "no PIN"; the generated types don't show that.
  const { data, error } = await supabase.rpc("set_parent_pin", {
    p_pin: null as unknown as string,
    p_password: text(form, "password"),
  });
  if (error) return { error: missMessage("error", null) };
  const reply = (data ?? {}) as Reply;
  if (reply.status !== "ok") return { error: missMessage(reply.status ?? "", reply.left ?? null) };
  await forgetUnlock();
  revalidatePath("/parent", "layout");
  return { ok: "PIN removed." };
}

export async function lockParent(): Promise<void> {
  const token = await gateToken();
  if (token) {
    const supabase = await signedIn();
    await supabase.rpc("lock_parent", { p_token: token });
    await forgetUnlock();
  }
  revalidatePath("/parent", "layout"); // so the back button doesn't show it again
  redirect("/dashboard");
}

/** "Not now" on the PIN card: ask again in a month. */
export async function askPinLater(): Promise<void> {
  (await cookies()).set("st-pin-later", "1", { maxAge: 30 * 24 * 3600, sameSite: "lax", path: "/parent" });
  revalidatePath("/parent");
}
