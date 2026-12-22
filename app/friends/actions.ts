"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { CHEER_KEYS } from "@/lib/friends/home";
import { squadNameOk } from "@/lib/friends/squads";
import { requireParentOpen } from "@/lib/parent/gate";
import { getActiveStudent } from "@/lib/students/active";
import { createServerSupabase } from "@/lib/supabase/server";

export type FriendFormState = { error?: string; ok?: string };

const Id = z.uuid();

/** Everything here acts as the learner selected on this device; the database checks the rest. */
async function asLearner() {
  const supabase = await createServerSupabase();
  const active = await getActiveStudent(supabase);
  return { supabase, studentId: active?.id ?? null };
}

function done() {
  revalidatePath("/friends");
  revalidatePath("/dashboard");
}

function message(data: unknown, fallback: string): FriendFormState {
  const d = (data ?? {}) as Record<string, unknown>;
  if (typeof d.error === "string") return { error: d.error };
  if (d.ok === true) return { ok: fallback };
  return { error: "Something went wrong. Try again." };
}

export async function addFriend(_prev: FriendFormState, form: FormData): Promise<FriendFormState> {
  const code = String(form.get("code") ?? "").replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  if (code.length !== 6) return { error: "A friend code has 6 letters and numbers." };
  const { supabase, studentId } = await asLearner();
  if (!studentId) return { error: "Choose a learner first." };
  const { data, error } = await supabase.rpc("add_friend_by_code", { p_student_id: studentId, p_code: code });
  if (error) return { error: "Couldn't add your friend. Try again." };
  const d = (data ?? {}) as Record<string, unknown>;
  if (typeof d.error === "string") return { error: d.error };
  done();
  const name = String(d.name ?? "your friend");
  switch (d.status) {
    case "already":
      return { ok: `You and ${name} are already connected.` };
    case "friends":
      return { ok: `You and ${name} are now friends!` };
    case "parent":
      return { ok: `Asked! Your parent needs to okay ${name} first.` };
    default:
      return { ok: `Request sent to ${name}. Once they accept, you're friends.` };
  }
}

export async function answerRequest(form: FormData): Promise<void> {
  const id = Id.safeParse(form.get("friendshipId"));
  if (!id.success) return;
  const { supabase, studentId } = await asLearner();
  if (!studentId) return;
  await supabase.rpc("answer_friend_request", {
    p_student_id: studentId,
    p_friendship_id: id.data,
    p_accept: form.get("accept") === "yes",
  });
  done();
}

export async function removeFriend(form: FormData): Promise<void> {
  const id = Id.safeParse(form.get("friendshipId"));
  if (!id.success) return;
  const supabase = await createServerSupabase();
  await supabase.rpc("remove_friend", { p_friendship_id: id.data });
  done();
  revalidatePath("/parent/settings");
}

export async function sendCheer(form: FormData): Promise<void> {
  const to = Id.safeParse(form.get("friendId"));
  const cheer = z.enum(CHEER_KEYS as [string, ...string[]]).safeParse(form.get("cheer"));
  if (!to.success || !cheer.success) return;
  const { supabase, studentId } = await asLearner();
  if (!studentId) return;
  await supabase.rpc("send_cheer", { p_student_id: studentId, p_friend_id: to.data, p_cheer: cheer.data });
  done();
}

export async function renewCode(): Promise<void> {
  const { supabase, studentId } = await asLearner();
  if (!studentId) return;
  await supabase.rpc("renew_friend_code", { p_student_id: studentId });
  done();
}

export async function createSquad(_prev: FriendFormState, form: FormData): Promise<FriendFormState> {
  const name = `${form.get("adjective") ?? ""} ${form.get("noun") ?? ""}`;
  const goal = Number(form.get("goalDays"));
  if (!squadNameOk(name)) return { error: "Pick both words for your squad name." };
  if (!Number.isInteger(goal) || goal < 3 || goal > 7) return { error: "Pick a goal of 3 to 7 days a week." };
  const { supabase, studentId } = await asLearner();
  if (!studentId) return { error: "Choose a learner first." };
  const { data, error } = await supabase.rpc("create_squad", { p_student_id: studentId, p_name: name, p_goal_days: goal });
  if (error) return { error: "Couldn't start the squad. Try again." };
  const res = message(data, `${name} is ready! Now invite your friends.`);
  if (res.ok) done();
  return res;
}

export async function inviteToSquad(_prev: FriendFormState, form: FormData): Promise<FriendFormState> {
  const squad = Id.safeParse(form.get("squadId"));
  const friend = Id.safeParse(form.get("friendId"));
  if (!squad.success || !friend.success) return { error: "Pick a friend to invite." };
  const { supabase, studentId } = await asLearner();
  if (!studentId) return { error: "Choose a learner first." };
  const { data, error } = await supabase.rpc("invite_to_squad", {
    p_student_id: studentId,
    p_squad_id: squad.data,
    p_friend_id: friend.data,
  });
  if (error) return { error: "Couldn't send the invite. Try again." };
  const res = message(data, "Invite sent!");
  if (res.ok) done();
  return res;
}

export async function answerSquadInvite(form: FormData): Promise<void> {
  const squad = Id.safeParse(form.get("squadId"));
  if (!squad.success) return;
  const { supabase, studentId } = await asLearner();
  if (!studentId) return;
  await supabase.rpc("answer_squad_invite", {
    p_student_id: studentId,
    p_squad_id: squad.data,
    p_accept: form.get("accept") === "yes",
  });
  done();
}

export async function leaveSquad(form: FormData): Promise<void> {
  const squad = Id.safeParse(form.get("squadId"));
  if (!squad.success) return;
  const { supabase, studentId } = await asLearner();
  if (!studentId) return;
  await supabase.rpc("leave_squad", { p_student_id: studentId, p_squad_id: squad.data });
  done();
}

// ---------------------------------------------------------------------------
// Parents
// ---------------------------------------------------------------------------
export async function setFriendsMode(_prev: FriendFormState, form: FormData): Promise<FriendFormState> {
  const mode = z.enum(["off", "approve", "on"]).safeParse(form.get("mode"));
  if (!mode.success) return { error: "Pick an option." };
  const supabase = await createServerSupabase();
  await requireParentOpen(supabase, "/parent/settings");
  const { data, error } = await supabase.rpc("set_friends_mode", { p_mode: mode.data });
  if (error) return { error: "Couldn't change Friends. Try again." };
  const res = message(
    data,
    mode.data === "off"
      ? "Friends is off. Your children's friends and squads were removed."
      : mode.data === "approve"
        ? "Friends is on. You'll okay each new friend here."
        : "Friends is on.",
  );
  if (res.ok) {
    done();
    revalidatePath("/parent/settings");
  }
  return res;
}

export async function approveFriend(form: FormData): Promise<void> {
  const id = Id.safeParse(form.get("friendshipId"));
  if (!id.success) return;
  const supabase = await createServerSupabase();
  await requireParentOpen(supabase, "/parent/settings");
  await supabase.rpc("parent_approve_friend", { p_friendship_id: id.data });
  revalidatePath("/parent/settings");
  done();
}
