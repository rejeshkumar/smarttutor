import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { parseFriendsHome, type FriendsHome } from "./home";

/**
 * Friends, squads and this week's league for a learner (handing out friends badges). Null when the
 * database can't say, for example before the friends migration is applied, so pages still render.
 */
export async function loadFriends(client: SupabaseClient<Database>, studentId: string): Promise<FriendsHome | null> {
  const { data, error } = await client.rpc("friends_home", { p_student_id: studentId });
  if (error) {
    console.error("friends_home failed", error.message);
    return null;
  }
  return parseFriendsHome(data);
}

export type ParentFriends = {
  mode: "off" | "approve" | "on";
  consent: boolean;
  children: {
    studentId: string;
    name: string;
    friends: {
      friendshipId: string;
      name: string;
      grade: string;
      status: "friends" | "needs_you" | "waiting_friend" | "asked_your_child" | "waiting_their_parent";
    }[];
    squads: { name: string; goalDays: number; members: number }[];
  }[];
};

/** The Friends section of Parent settings. Null before the migration is applied. */
export async function loadParentFriends(client: SupabaseClient<Database>): Promise<ParentFriends | null> {
  const { data, error } = await client.rpc("parent_friends");
  if (error || !data || typeof data !== "object") return null;
  const r = data as Record<string, unknown>;
  const arr = (v: unknown) => (Array.isArray(v) ? (v as Record<string, unknown>[]) : []);
  return {
    mode: r.mode === "approve" || r.mode === "on" ? r.mode : "off",
    consent: r.consent === true,
    children: arr(r.children).map((c) => ({
      studentId: String(c.student_id),
      name: String(c.name),
      friends: arr(c.friends).map((f) => ({
        friendshipId: String(f.friendship_id),
        name: String(f.name),
        grade: String(f.grade),
        status: String(f.status) as ParentFriends["children"][number]["friends"][number]["status"],
      })),
      squads: arr(c.squads).map((s) => ({ name: String(s.name), goalDays: Number(s.goal_days), members: Number(s.members) })),
    })),
  };
}
