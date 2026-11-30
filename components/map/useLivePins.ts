"use client";

import { useEffect } from "react";

/**
 * How often an open map asks for the pins again. Each ask is answered from the
 * server's cache, which a new tag clears, so somebody who joins shows on every
 * open map within this long without anyone reloading.
 */
const EVERY_MS = 15_000;

/** Keeps an open map current: on a timer while the tab is in view, and at once when somebody comes back to the tab. */
export function useLivePins(refresh: () => void, layersReady: boolean) {
  useEffect(() => {
    if (!layersReady) return;
    const tick = () => {
      if (document.visibilityState === "visible") refresh();
    };
    const timer = window.setInterval(tick, EVERY_MS);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [refresh, layersReady]);
}
