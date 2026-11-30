import { createClient } from "@supabase/supabase-js";

/**
 * Two throwaway accounts on Resend's test inbox. Mail sent to them is accepted
 * and dropped, so a message between them costs no real person an email and
 * never bounces. They are made fresh for each run and deleted at the end,
 * which removes their pins, gatherings and messages with them.
 */
export const PEOPLE = {
  a: { email: "delivered+nikkei-e2e-a@resend.dev", name: "E2E Tester A" },
  b: { email: "delivered+nikkei-e2e-b@resend.dev", name: "E2E Tester B" },
};

export function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

async function findUser(admin, email) {
  for (let page = 1; page <= 20; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw new Error(`listing users failed: ${error.message}`);
    const found = data.users.find((user) => user.email === email);
    if (found || data.users.length < 200) return found ?? null;
  }
  return null;
}

/** Deletes a test account if a past run left one behind. Only the two test addresses above are ever touched. */
export async function removeTestUser(admin, email) {
  if (!Object.values(PEOPLE).some((person) => person.email === email)) throw new Error(`refusing to delete ${email}`);
  const user = await findUser(admin, email);
  if (!user) return false;
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) throw new Error(`deleting ${email} failed: ${error.message}`);
  return true;
}

export async function createTestUser(admin, email) {
  const { data, error } = await admin.auth.admin.createUser({ email, email_confirm: true });
  if (error) throw new Error(`creating ${email} failed: ${error.message}`);
  return data.user;
}

/**
 * The link a sign-in email carries, made without sending the email: the map
 * address with the token in its query, which the page spends in the browser.
 */
export async function signInLink(admin, email, redirectTo) {
  const { data, error } = await admin.auth.admin.generateLink({ type: "magiclink", email, options: { redirectTo } });
  if (error) throw new Error(`making a sign-in link failed: ${error.message}`);
  const link = new URL(redirectTo);
  link.searchParams.set("token_hash", data.properties.hashed_token);
  link.searchParams.set("type", "email");
  return link.toString();
}

export async function pinCountFor(admin, userId) {
  const { count, error } = await admin.from("pins").select("id", { count: "exact", head: true }).eq("owner_id", userId);
  if (error) throw new Error(`reading pins failed: ${error.message}`);
  return count ?? 0;
}
