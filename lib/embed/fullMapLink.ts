import { countsPath } from "@/lib/paths";

/**
 * The full map, opened in the top window. `signIn` opens the sign-in panel on
 * arrival; `place` starts placing a tag. A sign-in email always lands on the
 * full map ready to place, so joining never sends somebody back to where they
 * started before they are on the map.
 */
export function fullMapUrl(signIn: boolean, { place = !signIn } = {}): string {
  const params = new URLSearchParams();
  if (signIn) params.set("signin", "1");
  if (place) params.set("place", "1");
  const query = params.toString();
  return query ? `${countsPath("/map")}?${query}` : countsPath("/map");
}
