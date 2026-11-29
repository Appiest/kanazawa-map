/** The page that introduces the map. The words were written for the map's first front door. */
export const COUNTS_INTRO =
  "Los Angeles has no single Japantown any more. Sawtelle and Little Tokyo are still here, but the community " +
  "they once held is spread across the basin, and most cities have the same story. This is a map of where " +
  "people actually are, wherever you live.";

/** Which small plate of the map illustrates an entry of the legend. */
export type LegendScene = "pin" | "community" | "spotlight";

export const COUNTS_LEGEND: { scene: LegendScene; title: string; detail: string }[] = [
  {
    scene: "pin",
    title: "Pin yourself",
    detail: "Your tag sits on your city or region, never on your street.",
  },
  {
    scene: "community",
    title: "See and find community",
    detail: "Filter by what people are into and reach out to anyone nearby.",
  },
  {
    scene: "spotlight",
    title: "Spotlight events and places",
    detail: "Japantowns, museums and memorial sites stay put. Gatherings come down once they happen.",
  },
];
