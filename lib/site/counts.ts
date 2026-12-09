/** The page that introduces the map. */
export const COUNTS_INTRO =
  "For the first time, Americans with Japanese heritage or a deep connection to Japanese culture can stand " +
  "together and be counted! This map shows our neighborhoods, our backgrounds and our interests. An inclusive " +
  "count helps all of us understand our community better.";

/** Which small plate of the map illustrates an entry of the legend. */
export type LegendScene = "pin" | "community" | "spotlight";

export const COUNTS_LEGEND: { scene: LegendScene; title: string; detail: string }[] = [
  {
    scene: "pin",
    title: "Pin yourself",
    detail: "Your tag sits on your city or region, never on your street. We encourage you to share Nikkei Counts with friends and family!",
  },
  {
    scene: "community",
    title: "See and find community",
    detail: "Filter by what people are into.",
  },
  {
    scene: "spotlight",
    title: "Spotlight events and places",
    detail: "Japantowns, museums and memorial sites stay put. Events come down once they happen.",
  },
];
