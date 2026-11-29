import { preconnect, preload } from "react-dom";
import { apiPath } from "@/lib/paths";

/** Only a basemap on another host is worth a preconnect; a local file is not. */
function remoteOrigin(url: string | undefined): string | null {
  if (!url?.startsWith("http")) return null;
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

const TILE_ORIGIN = remoteOrigin(process.env.NEXT_PUBLIC_TILE_URL);
const SUPABASE_ORIGIN = process.env.NEXT_PUBLIC_SUPABASE_URL;

/** The map needs its tiles, its database and its pins before anything else on the page. */
export function MapResourceHints() {
  if (TILE_ORIGIN) preconnect(TILE_ORIGIN, { crossOrigin: "anonymous" });
  if (SUPABASE_ORIGIN) preconnect(SUPABASE_ORIGIN);
  preload(apiPath("/pins"), { as: "fetch", crossOrigin: "anonymous" });
  return null;
}
