/**
 * Where the map lives inside the website. The folders under app/(map)/counts
 * and the cron path in vercel.json use the same prefix, so they move together.
 */
export const COUNTS_PATH = "/counts";

/** A page of the map, such as "/map" or "/moderate". */
export function countsPath(path: string): string {
  return `${COUNTS_PATH}${path}`;
}

export function apiPath(path: string): string {
  return countsPath(`/api${path}`);
}

/** Where this app answers. It differs from the host website while that site's domain still points elsewhere. */
export function publicOrigin(): string {
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.NEXT_PUBLIC_HOST_URL ?? "";
  return origin.replace(/\/+$/, "");
}

/** A full link to a page of the map, for emails. */
export function countsUrl(path: string): string {
  return `${publicOrigin()}${countsPath(path)}`;
}
