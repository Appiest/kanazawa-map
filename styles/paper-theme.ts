import type { Theme } from "protomaps-themes-base";
import { hexOf } from "./palette.ts";

type Step = Parameters<typeof hexOf>[1];
const paper = (step: Step) => hexOf("paper", step);
const water = (step: Step) => hexOf("water", step);
const land = (step: Step) => hexOf("land", step);
const sage = (step: Step) => hexOf("sage", step);
const sand = (step: Step) => hexOf("sand", step);
const ink = (step: Step) => hexOf("ink", step);

const LAND = land(50);
const HALO = land(50);
const LABEL = ink(700);
const LABEL_STRONG = ink(900);

/* The land is a pale sheet and everything on it is a clear, light colour, the
   way an illustrated guide map is coloured: parks a fresh green, the sea a sky
   blue, roads white. Park green stays well off the pin green and far lighter,
   so a park cannot be mistaken for somebody standing in one. */
const PARK = sage(200);
const PARK_DEEP = sage(300);
const BUILT = land(100);
const BUILT_SOFT = land(200);
const ROAD = paper(50);
const ROAD_EDGE = land(300);
const HIGHWAY = sand(200);
const HIGHWAY_EDGE = sand(300);

export const paperTheme: Theme = {
  background: LAND,
  earth: LAND,

  park_a: PARK,
  park_b: PARK_DEEP,
  wood_a: PARK,
  wood_b: PARK_DEEP,
  scrub_a: sage(200),
  scrub_b: sage(300),
  hospital: BUILT,
  industrial: BUILT,
  school: BUILT,
  pedestrian: BUILT,
  zoo: PARK,
  military: BUILT,
  aerodrome: BUILT,
  glacier: land(50),
  sand: sand(200),
  beach: sand(200),
  runway: BUILT_SOFT,

  water: water(300),
  pier: BUILT_SOFT,
  buildings: land(100),

  /* Roads are white ribbons with a faint edge, so a street reads as a street
     without drawing a dark web over the city. Highways take a pale sand. */
  other: ROAD,
  minor_service: ROAD,
  minor_a: ROAD,
  minor_b: ROAD,
  link: ROAD,
  major: ROAD,
  highway: HIGHWAY,
  minor_service_casing: ROAD_EDGE,
  minor_casing: ROAD_EDGE,
  link_casing: ROAD_EDGE,
  major_casing_early: ROAD_EDGE,
  major_casing_late: ROAD_EDGE,
  highway_casing_early: HIGHWAY_EDGE,
  highway_casing_late: HIGHWAY_EDGE,

  tunnel_other: land(100),
  tunnel_minor: land(100),
  tunnel_link: land(100),
  tunnel_major: land(200),
  tunnel_highway: land(200),
  tunnel_other_casing: LAND,
  tunnel_minor_casing: LAND,
  tunnel_link_casing: LAND,
  tunnel_major_casing: LAND,
  tunnel_highway_casing: LAND,

  bridges_other: ROAD,
  bridges_minor: ROAD,
  bridges_link: ROAD,
  bridges_major: ROAD,
  bridges_highway: HIGHWAY,
  bridges_other_casing: ROAD_EDGE,
  bridges_minor_casing: ROAD_EDGE,
  bridges_link_casing: ROAD_EDGE,
  bridges_major_casing: ROAD_EDGE,
  bridges_highway_casing: HIGHWAY_EDGE,

  railway: land(300),
  boundaries: ink(500),

  roads_label_minor: ink(600),
  roads_label_minor_halo: HALO,
  roads_label_major: LABEL,
  roads_label_major_halo: HALO,

  ocean_label: water(700),
  waterway_label: water(700),
  peak_label: LABEL,
  subplace_label: LABEL,
  subplace_label_halo: HALO,
  city_label: LABEL_STRONG,
  city_label_halo: HALO,
  state_label: ink(600),
  state_label_halo: HALO,
  country_label: ink(700),
  address_label: ink(600),
  address_label_halo: HALO,

  /* Seen from far out, where the country is one sheet: forest, desert and
     plain each get a breath of colour, and all of it is gone by zoom 7. */
  landcover: {
    barren: land(100),
    farmland: land(50),
    forest: sage(300),
    glacier: land(50),
    grassland: sage(200),
    scrub: sage(100),
    urban_area: land(100),
  },

  regular: "Archivo Regular",
  bold: "Archivo Medium",
  italic: "Archivo Regular",
};
