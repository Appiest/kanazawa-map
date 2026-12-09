"use client";

import { useCallback, useEffect, useRef } from "react";
import { Marker, type Map as MapLibreMap, type MapMouseEvent } from "maplibre-gl";
import { markerElement } from "@/components/map/markerElement";
import { cameraDuration } from "@/lib/motion";

export type Position = { lng: number; lat: number };

const TAG_HEIGHT = 56;
/** Where a new tag first stands: centred, and high enough that a panel along the bottom does not cover it. */
const START_HEIGHT = 0.36;

function startingPoint(map: MapLibreMap): Position {
  const { clientWidth, clientHeight } = map.getContainer();
  return map.unproject([clientWidth / 2, clientHeight * START_HEIGHT]);
}

function tagElement(): HTMLElement {
  const element = markerElement("person", TAG_HEIGHT);
  element.className =
    "cursor-grab active:cursor-grabbing [&>svg]:drop-shadow-md [&>svg]:transition-transform [&>svg]:duration-150 " +
    "motion-safe:[&>svg]:animate-plant active:[&>svg]:-translate-y-2 active:[&>svg]:scale-110";
  element.setAttribute("role", "img");
  element.setAttribute("aria-label", "Your tag. Drag it, or tap the map, to move it.");
  return element;
}

/**
 * A tag on the map that the person drags to where they want to be found, or
 * sends somewhere by tapping the map. The map still pans and zooms underneath,
 * so a long move is a pan and a short one is a drag.
 */
export function useDraggableTag(map: MapLibreMap | null, active: boolean, start: Position | null = null) {
  const marker = useRef<Marker | null>(null);

  useEffect(() => {
    if (!map || !active) return;
    const tag = new Marker({ element: tagElement(), anchor: "bottom", draggable: true })
      .setLngLat(start ?? startingPoint(map))
      .addTo(map);
    const moveHere = (event: MapMouseEvent) => tag.setLngLat(event.lngLat);
    map.on("click", moveHere);
    marker.current = tag;
    return () => {
      map.off("click", moveHere);
      tag.remove();
      marker.current = null;
    };
  }, [map, active, start]);

  const position = useCallback((): Position | null => {
    const at = marker.current?.getLngLat();
    return at ? { lng: at.lng, lat: at.lat } : null;
  }, []);

  /** Puts the tag on a spot and brings the map to it, as "Find me" does. */
  const moveTo = useCallback(
    (to: Position, zoom: number) => {
      marker.current?.setLngLat(to);
      map?.easeTo({ center: [to.lng, to.lat], zoom, duration: cameraDuration(900) });
    },
    [map],
  );

  return { position, moveTo };
}
