import { hexOf } from "./palette.ts";

/**
 * Every marker on the map, drawn once as SVG path data. The map paints these
 * onto a canvas through Path2D and the pages render them as inline SVG, so the
 * legend, the landing page and the map can never drift apart.
 *
 * People are enamel plant tags pushed into the ground and stay put. Several
 * people close together are a handful of tags, with the count on the front
 * one. Events are tickets on a broken stake, because they come down once they
 * have happened. Places are small buildings under a pennant.
 *
 * Each marker is lit from above: a darker edge under its face gives it
 * thickness, a pale line along the top gives it a sheen, and a soft ellipse
 * where it meets the ground stands it on the paper.
 */
export type MarkerKind = "person" | "person-selected" | "event" | "place" | "cluster";

type MarkerPart = { d: string; fill: string };
export type MarkerShape = { width: number; height: number; parts: MarkerPart[] };

const round = (value: number) => Math.round(value * 100) / 100;

function roundedRect(x: number, y: number, w: number, h: number, r: number): string {
  const side = w - 2 * r;
  const rise = h - 2 * r;
  return (
    `M${x + r} ${y}h${side}a${r} ${r} 0 0 1 ${r} ${r}v${rise}a${r} ${r} 0 0 1 -${r} ${r}` +
    `h-${side}a${r} ${r} 0 0 1 -${r} -${r}v-${rise}a${r} ${r} 0 0 1 ${r} -${r}z`
  );
}

function ellipse(cx: number, cy: number, rx: number, ry: number): string {
  return `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 -${2 * rx} 0z`;
}

const circle = (cx: number, cy: number, r: number) => ellipse(cx, cy, r, r);

/** A rounded rectangle turned about its own centre, for the tags at the back of a handful. */
function tiltedRect(cx: number, cy: number, w: number, h: number, r: number, degrees: number): string {
  const angle = (degrees * Math.PI) / 180;
  const at = (x: number, y: number) =>
    `${round(cx + x * Math.cos(angle) - y * Math.sin(angle))} ${round(cy + x * Math.sin(angle) + y * Math.cos(angle))}`;
  const [halfW, halfH] = [w / 2, h / 2];
  const arc = `A${r} ${r} 0 0 1`;
  return (
    `M${at(-halfW + r, -halfH)}L${at(halfW - r, -halfH)}${arc} ${at(halfW, -halfH + r)}` +
    `L${at(halfW, halfH - r)}${arc} ${at(halfW - r, halfH)}L${at(-halfW + r, halfH)}${arc} ${at(-halfW, halfH - r)}` +
    `L${at(-halfW, -halfH + r)}${arc} ${at(-halfW + r, -halfH)}z`
  );
}

function star(cx: number, cy: number, outer: number, inner: number): string {
  const points = Array.from({ length: 10 }, (_, index) => {
    const radius = index % 2 === 0 ? outer : inner;
    const angle = (index * Math.PI) / 5 - Math.PI / 2;
    return `${round(cx + radius * Math.cos(angle))} ${round(cy + radius * Math.sin(angle))}`;
  });
  return `M${points.join("L")}z`;
}

const PAPER = hexOf("paper", 50);
const SHEEN = `${PAPER}3d`;
const GROUND_SHADOW = hexOf("ink", 900);

/** Where a marker meets the paper: a wide faint ellipse with a darker one inside it. */
function groundShadow(cx: number, cy: number, reach: number): MarkerPart[] {
  return [
    { d: ellipse(cx, cy, reach, reach * 0.28), fill: `${GROUND_SHADOW}1f` },
    { d: ellipse(cx, cy, reach * 0.55, reach * 0.17), fill: `${GROUND_SHADOW}2e` },
  ];
}

const TAG_SIZE = { width: 28, height: 40 };
const FACE = roundedRect(3, 3, 22, 14, 3);
const FACE_EDGE = roundedRect(3, 4.6, 22, 14, 3);
const FACE_SHEEN = roundedRect(5.75, 4.3, 16.5, 1.1, 0.55);
const HOLE = circle(14, 10, 2.1);
/** The rim of the hole that the light does not reach. */
const HOLE_SHADE = "M11.9 10a2.1 2.1 0 0 1 4.2 0a2.25 2.25 0 0 0 -4.2 0z";
const STAKE = "M13 17h2v18.8l-1 2.2l-1-2.2z";
const THICK_STAKE = "M12 17h4v18l-2 3l-2-3z";

/** The person tag as bare shapes, for drawing the motif in one color on the website. */
export const TAG_OUTLINE = { ...TAG_SIZE, stake: THICK_STAKE, face: FACE, hole: HOLE } as const;

type TagColors = { face: string; edge: string; stake: string; hole: string; ring?: string };

function tag({ face, edge, stake, hole, ring }: TagColors): MarkerShape {
  return {
    ...TAG_SIZE,
    parts: [
      ...groundShadow(14, 37.6, 6.5),
      { d: STAKE, fill: stake },
      ...(ring ? [{ d: roundedRect(1, 1, 26, 19.6, 5), fill: ring }] : []),
      { d: FACE_EDGE, fill: edge },
      { d: FACE, fill: face },
      { d: FACE_SHEEN, fill: SHEEN },
      { d: HOLE, fill: hole },
      { d: HOLE_SHADE, fill: `${edge}99` },
    ],
  };
}

const TICKET = "M3 3H25V7.7A2.3 2.3 0 0 0 25 12.3V17H3V12.3A2.3 2.3 0 0 0 3 7.7Z";
const TICKET_EDGE = "M3 4.6H25V9.3A2.3 2.3 0 0 0 25 13.9V18.6H3V13.9A2.3 2.3 0 0 0 3 9.3Z";

const event: MarkerShape = {
  ...TAG_SIZE,
  parts: [
    ...groundShadow(14, 37.6, 6.5),
    { d: "M13 20.4h2v3.8h-2zM13 26h2v3.8h-2zM13 31.6h2v4.2l-1 2.2l-1-2.2z", fill: hexOf("clay", 700) },
    { d: TICKET_EDGE, fill: hexOf("clay", 700) },
    { d: TICKET, fill: hexOf("clay", 500) },
    { d: roundedRect(6, 4.3, 16, 1.1, 0.55), fill: SHEEN },
    { d: "M9 5.8h1.2v2h-1.2zM9 9h1.2v2h-1.2zM9 12.2h1.2v2h-1.2z", fill: `${PAPER}d9` },
    { d: star(17, 10.2, 3.5, 1.5), fill: PAPER },
  ],
};

const ROOF = "M16 9L29 15.5L16 22L3 15.5Z";
const LIT_WALL = "M3 15.5L16 22L16 35L3 28.5Z";
const SHADED_WALL = "M29 15.5L16 22L16 35L29 28.5Z";

const place: MarkerShape = {
  width: 32,
  height: 40,
  parts: [
    ...groundShadow(16, 35.4, 14),
    { d: LIT_WALL, fill: PAPER },
    { d: SHADED_WALL, fill: hexOf("paper", 300) },
    { d: ROOF, fill: hexOf("brand", 800) },
    { d: "M16 9L3 15.5L3 16.6L16 10.1L29 16.6L29 15.5Z", fill: `${PAPER}33` },
    { d: "M5.6 20.4L10.4 22.8L10.4 26.6L5.6 24.2Z", fill: hexOf("gold", 400) },
    { d: "M20 27.6L24.4 25.4L24.4 30.8L20 33Z", fill: hexOf("brand", 900) },
    { d: "M15.4 1.5h1.2v14h-1.2z", fill: hexOf("brand", 900) },
    { d: "M16.6 2L24 4.4L16.6 7Z", fill: hexOf("gold", 600) },
  ],
};

const BACK_TAG = { width: 20, height: 13, radius: 3 };
const FRONT_TAG = { x: 8, y: 9, width: 28, height: 17, radius: 3.6 };

/** One tag at the back of the handful, leaning away from the middle, with its own darker edge. */
function backTag(cx: number, lean: number): MarkerPart[] {
  const { width, height, radius } = BACK_TAG;
  return [
    { d: tiltedRect(cx, 10.4, width, height, radius, lean), fill: hexOf("green", 800) },
    { d: tiltedRect(cx, 9.2, width, height, radius, lean), fill: hexOf("green", 700) },
    { d: circle(cx + lean / 5, 5.4, 1.5), fill: `${PAPER}cc` },
  ];
}

const cluster: MarkerShape = {
  width: 44,
  height: 42,
  parts: [
    ...groundShadow(22, 39.6, 8.5),
    { d: "M20.8 25h2.4v12.4l-1.2 2.4l-1.2-2.4z", fill: hexOf("green", 700) },
    ...backTag(13.5, -15),
    ...backTag(30.5, 15),
    { d: roundedRect(FRONT_TAG.x - 0.9, FRONT_TAG.y - 0.9, FRONT_TAG.width + 1.8, FRONT_TAG.height + 3.4, FRONT_TAG.radius + 0.9), fill: hexOf("green", 800) },
    { d: roundedRect(FRONT_TAG.x, FRONT_TAG.y, FRONT_TAG.width, FRONT_TAG.height, FRONT_TAG.radius), fill: hexOf("green", 600) },
    { d: roundedRect(FRONT_TAG.x + 3.25, FRONT_TAG.y + 1.4, FRONT_TAG.width - 6.5, 1.1, 0.55), fill: SHEEN },
  ],
};

/** Where the count sits on the front tag of a handful, measured up from the bottom of the marker. */
export const CLUSTER_COUNT_RISE = cluster.height - (FRONT_TAG.y + FRONT_TAG.height / 2);

export const MARKERS: Record<MarkerKind, MarkerShape> = {
  person: tag({ face: hexOf("green", 600), edge: hexOf("green", 800), stake: hexOf("green", 700), hole: PAPER }),
  "person-selected": tag({
    face: hexOf("brand", 900),
    edge: hexOf("brand", 950),
    stake: hexOf("brand", 900),
    hole: hexOf("amber", 400),
    ring: hexOf("amber", 400),
  }),
  event,
  place,
  cluster,
};
