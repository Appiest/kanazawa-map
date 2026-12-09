import { layersWithCustomTheme } from "protomaps-themes-base";
import type { ExpressionSpecification, FilterSpecification, LayerSpecification, StyleSpecification } from "maplibre-gl";
import { BASEMAP_SOURCE_ID, GLYPHS_URL, TILE_URL } from "@/lib/config";
import { paperTheme } from "./paper-theme";
import { hexOf } from "./palette";

/** Labels the paper survey drops so the pins own the screen. */
const SUPPRESSED_LAYERS = new Set(["pois", "roads_labels_minor", "buildings_labels", "roads_taxiway", "roads_runway"]);

/**
 * Protomaps sets country, region, subplace and ocean labels in uppercase.
 * Place names are not uppercase content, and letterform shape is most of how
 * a name is recognised, so every label renders as written.
 */
function withoutUppercase(layer: LayerSpecification): LayerSpecification {
  if (layer.type !== "symbol" || layer.layout?.["text-transform"] !== "uppercase") return layer;
  const { "text-transform": _uppercase, ...layout } = layer.layout;
  return { ...layer, layout };
}

const fadeIn = (from: number, to: number): ExpressionSpecification => ["interpolate", ["linear"], ["zoom"], from, 0, to, 1];

/**
 * Seen from far out, every highway in the country draws at once and the land
 * turns into a web. Roads wait until the view is close enough to follow one.
 */
const ROAD_ARRIVAL: [RegExp, { from: number; to: number }][] = [
  [/^roads(_bridges|_tunnels)?_highway/, { from: 5.5, to: 7.5 }],
  [/^roads(_bridges|_tunnels)?_major/, { from: 7.5, to: 9.5 }],
  [/^roads(_bridges|_tunnels)?_(minor|link)(?!_service)/, { from: 12.5, to: 14 }],
  [/^roads(_bridges|_tunnels)?_(other|minor_service)/, { from: 15, to: 16.5 }],
  [/^roads_rail$/, { from: 10, to: 12 }],
];

function arrivingLate(layer: LayerSpecification): LayerSpecification {
  const arrival = ROAD_ARRIVAL.find(([pattern]) => pattern.test(layer.id))?.[1];
  if (layer.type !== "line" || !arrival) return layer;
  return { ...layer, minzoom: Math.max(layer.minzoom ?? 0, arrival.from), paint: { ...layer.paint, "line-opacity": fadeIn(arrival.from, arrival.to) } };
}

/** A country border is a firm dashed rule; a state line is a row of fine dots that never fights a coast or a road. */
const BORDER_PAINT: Record<string, LayerSpecification["paint"]> = {
  boundaries_country: { "line-color": hexOf("ink", 600), "line-width": 1.1, "line-dasharray": [5, 2] },
  boundaries: { "line-color": hexOf("ink", 500), "line-width": 0.9, "line-opacity": 0.7, "line-dasharray": [0.6, 2.4] },
};

/** Counties and city limits are left out: they run into the sea and across the pins, and nobody finds a person by them. */
const STATE_LINES_ONLY: FilterSpecification = ["all", [">", "kind_detail", 2], ["<=", "kind_detail", 4]];

function withBorderWeight(layer: LayerSpecification): LayerSpecification {
  const paint = BORDER_PAINT[layer.id];
  if (layer.type !== "line" || !paint) return layer;
  const filter = layer.id === "boundaries" ? STATE_LINES_ONLY : layer.filter;
  return { ...layer, filter, layout: { ...layer.layout, "line-cap": "round" }, paint } as LayerSpecification;
}

/** Labels sit in a soft pool of paper, so a line running under a name never touches it. */
function withSoftHalo(layer: LayerSpecification): LayerSpecification {
  if (layer.type !== "symbol") return layer;
  return { ...layer, paint: { ...layer.paint, "text-halo-width": 1.6, "text-halo-blur": 0.6 } };
}

/**
 * The shore the way a printed chart draws it: a firm line on the coast, and
 * the water beside it a shade deeper, fading out toward open sea. The deeper
 * band is one wide, soft line set off to the water side, so a ragged coast
 * shades evenly where separate stepped lines would pile into a smudge.
 */
const SHALLOWS = { width: 16, blur: 13, opacity: 0.24 };
/** Shallows belong to a coast. Around a reservoir, a marsh or a river they turn into blurred blots. */
const OPEN_SEA: FilterSpecification = ["all", ["==", "$type", "Polygon"], ["in", "kind", "ocean", "sea"]];
/** Polygon rings in the tiles run clockwise on screen, so a negative offset lands on the water side of the shore. */
const TOWARD_WATER = -1;

function shoreLayers(): LayerSpecification[] {
  const filter: FilterSpecification = ["==", "$type", "Polygon"];
  const water = { source: BASEMAP_SOURCE_ID, "source-layer": "water", filter };
  return [
    {
      ...water,
      filter: OPEN_SEA,
      id: "water_shallows",
      type: "line",
      layout: { "line-join": "round" },
      paint: {
        "line-color": hexOf("water", 500),
        "line-width": SHALLOWS.width,
        "line-blur": SHALLOWS.blur,
        "line-opacity": SHALLOWS.opacity,
        "line-offset": (TOWARD_WATER * SHALLOWS.width) / 2,
      },
    },
    {
      ...water,
      id: "water_shore",
      type: "line",
      layout: { "line-join": "round" },
      paint: { "line-color": hexOf("water", 600), "line-width": 0.9, "line-opacity": 0.55 },
    },
  ];
}

/** The shore is drawn straight after the water it outlines, under every road and bridge. */
function withShore(layers: LayerSpecification[]): LayerSpecification[] {
  const water = layers.findIndex((layer) => layer.id === "water");
  return [...layers.slice(0, water + 1), ...shoreLayers(), ...layers.slice(water + 1)];
}

/**
 * Seen from far out, the open sea carries seigaiha waves, the way an
 * illustrated map fills its oceans. They fade as the view closes in on a
 * city, where the sea is a strip of coast and a pattern would only be noise.
 */
function waveLayer(): LayerSpecification {
  return {
    id: "water_waves",
    type: "fill",
    source: BASEMAP_SOURCE_ID,
    "source-layer": "water",
    filter: OPEN_SEA,
    maxzoom: 9,
    paint: {
      "fill-pattern": "seigaiha",
      "fill-opacity": ["interpolate", ["linear"], ["zoom"], 3, 0.85, 6.5, 0.55, 8.5, 0],
    },
  };
}

/** The waves sit straight on the water, under the shore line. */
function withWaves(layers: LayerSpecification[]): LayerSpecification[] {
  const water = layers.findIndex((layer) => layer.id === "water");
  return [...layers.slice(0, water + 1), waveLayer(), ...layers.slice(water + 1)];
}

export function buildMapStyle(): StyleSpecification {
  const basemapLayers = layersWithCustomTheme(BASEMAP_SOURCE_ID, paperTheme, "en")
    .filter((layer) => !SUPPRESSED_LAYERS.has(layer.id))
    .map(withoutUppercase)
    .map(arrivingLate)
    .map(withBorderWeight)
    .map(withSoftHalo);

  return {
    version: 8,
    glyphs: GLYPHS_URL,
    sources: {
      [BASEMAP_SOURCE_ID]: {
        type: "vector",
        url: `pmtiles://${TILE_URL}`,
        attribution:
          '<a href="https://openstreetmap.org/copyright">OpenStreetMap</a>, <a href="https://protomaps.com">Protomaps</a>',
      },
    },
    layers: [
      { id: "land", type: "background", paint: { "background-color": hexOf("land", 50) } },
      ...withWaves(withShore(basemapLayers)),
    ],
  };
}
