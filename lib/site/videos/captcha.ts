import { RequestFailure } from "@/lib/server/failure";

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/**
 * Checks the robot check when TURNSTILE_SECRET_KEY is set. Without the secret
 * the form runs without one, as it does in development.
 */
export async function assertHuman(token: string | null | undefined, ip: string | null): Promise<void> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return;
  if (!token) throw new RequestFailure(400, "Finish the robot check, then send it again.");

  const form = new URLSearchParams({ secret, response: token });
  if (ip) form.set("remoteip", ip);
  const response = await fetch(VERIFY_URL, { method: "POST", body: form }).catch(() => null);
  const result = (await response?.json().catch(() => null)) as { success?: boolean } | null;
  if (!result?.success) throw new RequestFailure(400, "The robot check did not pass. Try it again.");
}
