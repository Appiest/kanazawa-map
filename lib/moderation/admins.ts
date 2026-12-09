import { serviceClient } from "@/lib/supabase/server";

/**
 * Nikkei Nexus admins, kept in NIKKEI_NEXUS_ADMINS (comma separated) rather
 * than in the repository, which is public. An admin becomes a moderator the
 * first time they open the queue signed in with a confirmed address on the
 * list, and gets every "needs a look" email whether or not they have signed in.
 */
export function listedAdmins(): string[] {
  return (process.env.NIKKEI_NEXUS_ADMINS ?? "")
    .split(",")
    .map((address) => address.trim().toLowerCase())
    .filter((address) => address.includes("@"));
}

/** True when the caller was on the list and is now a moderator. */
export async function promoteListedAdmin(accessToken: string): Promise<boolean> {
  const admins = listedAdmins();
  const supabase = serviceClient();
  if (admins.length === 0 || !supabase) return false;

  const { data } = await supabase.auth.getUser(accessToken);
  const user = data.user;
  if (!user?.email || !user.email_confirmed_at || !admins.includes(user.email.toLowerCase())) return false;

  const { error } = await supabase.from("moderators").upsert({ user_id: user.id }, { onConflict: "user_id" });
  if (error) console.error("[moderation] could not add a listed admin:", error.code);
  return !error;
}
