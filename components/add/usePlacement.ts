"use client";

import { useCallback, useState } from "react";
import type { Map as MapLibreMap } from "maplibre-gl";
import { authorizedFetch } from "@/lib/http/client";
import { useDraggableTag, type Position } from "./useDraggableTag";

export type { Position };

export type Area = { name: string; centre: Position };

/** The city and the region around a point. Either can be missing. */
export type Surroundings = { city: Area | null; region: Area | null };

const UNKNOWN: Surroundings = { city: null, region: null };

export async function describeSurroundings(lng: number, lat: number): Promise<Surroundings> {
  try {
    const response = await authorizedFetch(`/geocode/reverse?lat=${lat}&lng=${lng}`);
    if (!response?.ok) return UNKNOWN;
    return (await response.json()) as Surroundings;
  } catch {
    return UNKNOWN;
  }
}

/** Where the tag goes: dragged by hand, tapped onto the map, or found by the browser. */
export function usePlacement(map: MapLibreMap | null, placing: boolean) {
  const [lastSpot, setLastSpot] = useState<Position | null>(null);
  const tag = useDraggableTag(map, placing, lastSpot);
  const [surroundings, setSurroundings] = useState<Surroundings | null>(null);
  const [locating, setLocating] = useState(false);
  const [locateError, setLocateError] = useState<string | null>(null);

  /** The spot under the tag is read once, turned into areas, and dropped. */
  const capture = useCallback(async (): Promise<Surroundings> => {
    const spot = tag.position();
    if (!spot) return UNKNOWN;
    setSurroundings(null);
    setLastSpot(spot);
    const found = await describeSurroundings(spot.lng, spot.lat);
    setSurroundings(found);
    return found;
  }, [tag]);

  const locate = useCallback(() => {
    if (!map || !navigator.geolocation) {
      setLocateError("This browser cannot share your location. Drag your tag instead.");
      return;
    }

    setLocating(true);
    setLocateError(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        tag.moveTo({ lng: coords.longitude, lat: coords.latitude }, 12);
      },
      () => {
        setLocating(false);
        setLocateError("Could not get your location. Drag your tag instead.");
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }, [map, tag]);

  return { surroundings, capture, locate, locating, locateError };
}
