"use client";

import MapCanvas from "@/components/map/MapCanvas";
import { SHOW_EVERYTHING } from "@/components/map/useMarkerVisibility";
import type { AnchorPlace } from "@/lib/pins/types";
import { useSession } from "@/lib/supabase/useSession";

const IN_PAGE = { kind: "embed", inPage: true } as const;

/** The map with its sign-in state. Kept in its own file so the website only downloads it when the map is about to show. */
export default function InlineMap({ anchors }: { anchors: AnchorPlace[] }) {
  const session = useSession();
  return <MapCanvas anchors={anchors} shown={SHOW_EVERYTHING} session={session} variant={IN_PAGE} />;
}
