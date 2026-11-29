import { countsPath } from "@/lib/paths";

const EMBED_PAGE = countsPath("/embed");

/**
 * The page of the website the map is showing on, whether it was set into that
 * page directly or sits there in an iframe on the same origin. Null when the
 * embed page was opened by itself, which is nowhere to come back to.
 */
function hostPagePath(): string | null {
  try {
    const top = window.top ?? window;
    if (top.location.pathname.startsWith(EMBED_PAGE)) return null;
    return `${top.location.pathname}${top.location.search}`;
  } catch {
    return null;
  }
}

/** The full map, opened in the top window. With `signIn`, the sign-in panel opens and returns here after. */
export function fullMapUrl(signIn: boolean): string {
  const map = countsPath("/map");
  if (!signIn) return map;

  const params = new URLSearchParams({ signin: "1" });
  const back = hostPagePath();
  if (back) params.set("next", back);
  return `${map}?${params}`;
}
