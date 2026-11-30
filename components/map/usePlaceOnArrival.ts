"use client";

import { useEffect, useRef } from "react";
import { useLocationSearch } from "@/lib/useLocationSearch";

/** The query flag a sign-in email carries, so the map opens straight on "Place my tag here". */
export const PLACE_ON_ARRIVAL = "place";

/**
 * Somebody who signed in to join lands on the map with `?place=1`. Once the
 * map knows they have no tag yet, placing starts by itself, once, and the flag
 * is taken out of the address so a reload does not start it again.
 */
export function usePlaceOnArrival(hasNoPin: boolean, start: () => void) {
  const asked = useLocationSearch().get(PLACE_ON_ARRIVAL) === "1";
  const done = useRef(false);

  useEffect(() => {
    if (!asked || !hasNoPin || done.current) return;
    done.current = true;
    const url = new URL(window.location.href);
    url.searchParams.delete(PLACE_ON_ARRIVAL);
    window.history.replaceState(window.history.state, "", url);
    start();
  }, [asked, hasNoPin, start]);
}
