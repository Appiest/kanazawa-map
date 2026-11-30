import { countsPath } from "@/lib/paths";

/**
 * Where to send somebody after they sign in. Only a path on this same origin
 * is accepted, so a crafted link cannot bounce a fresh session to another
 * site. Anything else comes back null.
 */
export function safeReturnPath(value: string | null | undefined, origin: string): string | null {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return null;
  try {
    const url = new URL(value, origin);
    if (url.origin !== origin) return null;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}

/**
 * The address a sign-in email links back to: the map, ready to place a tag,
 * plus where to go next when somebody signed in for another reason.
 */
export function signInRedirect(origin: string, returnTo: string | null): string {
  const params = new URLSearchParams({ place: "1" });
  const next = safeReturnPath(returnTo, origin);
  if (next) params.set("next", next);
  return `${origin}${countsPath("/map")}?${params}`;
}
