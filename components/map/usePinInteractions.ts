"use client";

import { useEffect } from "react";
import type { GeoJSONSource, MapLayerMouseEvent, Map as MapLibreMap } from "maplibre-gl";
import { PIN_SOURCE_ID } from "@/lib/config";
import { cameraDuration } from "@/lib/motion";
import { CLUSTER_LAYER_ID, PIN_LAYER_ID } from "./pin-layers";

const HOVERABLE_LAYERS = [PIN_LAYER_ID, CLUSTER_LAYER_ID, "anchors-label"];

function readSeq(event: MapLayerMouseEvent): number | null {
  const seq = event.features?.[0]?.properties?.seq;
  return typeof seq === "number" ? seq : null;
}

/** Opening a cluster flies to the zoom where it breaks apart. */
async function expandCluster(map: MapLibreMap, event: MapLayerMouseEvent) {
  const feature = event.features?.[0];
  const clusterId = feature?.properties?.cluster_id;
  if (typeof clusterId !== "number" || feature?.geometry.type !== "Point") return;

  const source = map.getSource<GeoJSONSource>(PIN_SOURCE_ID);
  if (!source) return;

  const zoom = await source.getClusterExpansionZoom(clusterId);
  map.easeTo({
    center: feature.geometry.coordinates as [number, number],
    zoom,
    duration: cameraDuration(420),
  });
}

/** The share of the map's height a pin may sit above before the card that opens at the bottom could cover it. */
const CLEAR_OF_CARD = 0.4;
/** Where an opened pin is brought to, as a share of the map's height from the top. */
const ABOVE_CARD = 0.28;

/** Cards open centred on the bottom edge, so a pin low on the map is brought up above where its card will sit. */
function keepAboveCard(map: MapLibreMap, event: MapLayerMouseEvent) {
  const feature = event.features?.[0];
  if (feature?.geometry.type !== "Point") return;
  const height = map.getContainer().clientHeight;
  const pin = map.project(feature.geometry.coordinates as [number, number]);
  if (pin.y < height * CLEAR_OF_CARD) return;
  map.panBy([0, pin.y - height * ABOVE_CARD], { duration: cameraDuration(360) });
}

type Handlers = {
  onSelect: (seq: number) => void;
  onPrefetch: (seq: number) => void;
  onDismiss: () => void;
};

export function usePinInteractions(
  map: MapLibreMap | null,
  layersReady: boolean,
  { onSelect, onPrefetch, onDismiss }: Handlers,
) {
  useEffect(() => {
    if (!map || !layersReady) return;

    const canvas = map.getCanvas();
    const pointer = () => {
      canvas.style.cursor = "pointer";
    };
    const reset = () => {
      canvas.style.cursor = "";
    };

    const openPin = (event: MapLayerMouseEvent) => {
      const seq = readSeq(event);
      if (seq === null) return;
      onSelect(seq);
      keepAboveCard(map, event);
    };

    const prefetchPin = (event: MapLayerMouseEvent) => {
      pointer();
      const seq = readSeq(event);
      if (seq !== null) onPrefetch(seq);
    };

    const openCluster = (event: MapLayerMouseEvent) => {
      void expandCluster(map, event);
    };

    // A click that hits no pin is a click on the map, which closes the card.
    const dismissOnBackground = (event: MapLayerMouseEvent) => {
      const hits = map.queryRenderedFeatures(event.point, { layers: [PIN_LAYER_ID, CLUSTER_LAYER_ID] });
      if (hits.length === 0) onDismiss();
    };

    map.on("click", PIN_LAYER_ID, openPin);
    map.on("click", CLUSTER_LAYER_ID, openCluster);
    map.on("click", dismissOnBackground);
    map.on("mousemove", PIN_LAYER_ID, prefetchPin);
    for (const layer of HOVERABLE_LAYERS) {
      map.on("mouseenter", layer, pointer);
      map.on("mouseleave", layer, reset);
    }

    return () => {
      map.off("click", PIN_LAYER_ID, openPin);
      map.off("click", CLUSTER_LAYER_ID, openCluster);
      map.off("click", dismissOnBackground);
      map.off("mousemove", PIN_LAYER_ID, prefetchPin);
      for (const layer of HOVERABLE_LAYERS) {
        map.off("mouseenter", layer, pointer);
        map.off("mouseleave", layer, reset);
      }
      reset();
    };
  }, [map, layersReady, onSelect, onPrefetch, onDismiss]);
}
