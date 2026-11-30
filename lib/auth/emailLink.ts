"use client";

import type { EmailOtpType } from "@supabase/supabase-js";
import { browserClient } from "@/lib/supabase/browser";

export type LinkArrival = "none" | "signed-in" | "failed";

/**
 * The sign-in email links to the map with `token_hash` in the query, and the
 * page spends it here in the browser. Mail scanners such as Proofpoint and
 * Safe Links fetch every link before the reader can click it. A link that
 * signed in on the server was used up by that fetch. A scanner does not run
 * this script, so the token is still there when the reader arrives.
 *
 * An older link that was used up or ran out comes back from Supabase with
 * `error_code` in the hash. That counts as a failed arrival too.
 */
const TOKEN_PARAMS = ["token_hash", "type"] as const;

function tokenFrom(url: URL): { tokenHash: string; type: EmailOtpType } | null {
  const tokenHash = url.searchParams.get("token_hash");
  if (!tokenHash) return null;
  return { tokenHash, type: (url.searchParams.get("type") ?? "email") as EmailOtpType };
}

function linkErrorIn(url: URL): boolean {
  return new URLSearchParams(url.hash.slice(1)).has("error_code");
}

/** Takes the token or the error out of the address, so a reload or a shared address does not repeat it. */
function forgetLink(url: URL) {
  for (const name of TOKEN_PARAMS) url.searchParams.delete(name);
  if (linkErrorIn(url)) url.hash = "";
  window.history.replaceState(window.history.state, "", url);
}

async function spendToken(token: { tokenHash: string; type: EmailOtpType }): Promise<LinkArrival> {
  const supabase = browserClient();
  if (!supabase) return "failed";
  const { error } = await supabase.auth.verifyOtp({ token_hash: token.tokenHash, type: token.type });
  return error ? "failed" : "signed-in";
}

async function readArrival(): Promise<LinkArrival> {
  const url = new URL(window.location.href);
  const token = tokenFrom(url);
  const failedBefore = linkErrorIn(url);
  if (!token && !failedBefore) return "none";
  forgetLink(url);
  return token ? spendToken(token) : "failed";
}

let arrival: Promise<LinkArrival> | null = null;

/** Once per page load: a token can be spent only once, and React may run an effect twice. */
export function emailLinkArrival(): Promise<LinkArrival> {
  arrival ??= readArrival();
  return arrival;
}
