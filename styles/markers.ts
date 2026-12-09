import { hexOf } from "./palette.ts";

/**
 * Every marker on the map, drawn once as SVG path data. The map paints these
 * onto a canvas through Path2D and the pages render them as inline SVG, so the
 * legend, the landing page and the map can never drift apart.
 *
 * They are drawn the way an illustrated guide map draws its landmarks: flat
 * colour, outlined in a darker shade of the same colour rather than black,
 * one hard-edged shadow tone along the lower edge, and a single white glint
 * where the light from the upper left catches. Every marker follows the same
 * rule, so they read as one hand.
 *
 * People are plant tags pushed into the ground, each with a small face. A
 * handful close together is a front tag with the count and two friends
 * peeking over it. Events are tickets on a broken stake, because they come
 * down once they have happened. Places are small Japanese buildings with a
 * curved roof and a lantern by the door.
 */
export type MarkerKind = "person" | "person-selected" | "event" | "place" | "cluster";

/** A filled shape, an outlined one, or both. `width` is in the marker's own units. */
export type MarkerPart = { d: string; fill?: string; stroke?: string; width?: number };
export type MarkerShape = { width: number; height: number; parts: MarkerPart[] };

/** The outer outline of every marker, and the finer one for detail inside it. */
const OUTLINE = 1.4;
const INNER_LINE = 0.85;

const round = (value: number) => Math.round(value * 100) / 100;

function roundedRect(x: number, y: number, w: number, h: number, r: number): string {
  const side = round(w - 2 * r);
  const rise = round(h - 2 * r);
  return (
    `M${round(x + r)} ${y}h${side}a${r} ${r} 0 0 1 ${r} ${r}v${rise}a${r} ${r} 0 0 1 -${r} ${r}` +
    `h-${side}a${r} ${r} 0 0 1 -${r} -${r}v-${rise}a${r} ${r} 0 0 1 ${r} -${r}z`
  );
}

/** The bottom of a rounded rectangle from `from` down, for the band the light does not reach. */
function lowerBand(x: number, y: number, w: number, h: number, r: number, from: number): string {
  const bottom = y + h;
  return `M${x} ${from}H${x + w}V${round(bottom - r)}a${r} ${r} 0 0 1 -${r} ${r}H${round(x + r)}a${r} ${r} 0 0 1 -${r} -${r}Z`;
}

function ellipse(cx: number, cy: number, rx: number, ry: number): string {
  return `M${round(cx - rx)} ${cy}a${rx} ${ry} 0 1 0 ${round(2 * rx)} 0a${rx} ${ry} 0 1 0 -${round(2 * rx)} 0z`;
}

const circle = (cx: number, cy: number, r: number) => ellipse(cx, cy, r, r);

/** A point turned about a centre, for the tags at the back of a handful. */
function turned(cx: number, cy: number, degrees: number) {
  const angle = (degrees * Math.PI) / 180;
  return (x: number, y: number): [number, number] => [
    round(cx + x * Math.cos(angle) - y * Math.sin(angle)),
    round(cy + x * Math.sin(angle) + y * Math.cos(angle)),
  ];
}

function tiltedRect(cx: number, cy: number, w: number, h: number, r: number, degrees: number): string {
  const at = turned(cx, cy, degrees);
  const p = (x: number, y: number) => at(x, y).join(" ");
  const [halfW, halfH] = [w / 2, h / 2];
  const arc = `A${r} ${r} 0 0 1`;
  return (
    `M${p(-halfW + r, -halfH)}L${p(halfW - r, -halfH)}${arc} ${p(halfW, -halfH + r)}` +
    `L${p(halfW, halfH - r)}${arc} ${p(halfW - r, halfH)}L${p(-halfW + r, halfH)}${arc} ${p(-halfW, halfH - r)}` +
    `L${p(-halfW, -halfH + r)}${arc} ${p(-halfW + r, -halfH)}z`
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

/** The four-pointed glint an illustrator puts on something shiny. */
function glint(cx: number, cy: number, reach: number): string {
  const waist = reach * 0.22;
  return (
    `M${cx} ${round(cy - reach)}Q${round(cx + waist)} ${round(cy - waist)} ${round(cx + reach)} ${cy}` +
    `Q${round(cx + waist)} ${round(cy + waist)} ${cx} ${round(cy + reach)}` +
    `Q${round(cx - waist)} ${round(cy + waist)} ${round(cx - reach)} ${cy}` +
    `Q${round(cx - waist)} ${round(cy - waist)} ${cx} ${round(cy - reach)}z`
  );
}

const PAPER = hexOf("paper", 50);
const LIGHT = `${PAPER}e6`;
const BLUSH = `${hexOf("sakura", 400)}cc`;

/** Where a marker meets the ground: one flat shadow, no blur, the way a cel is painted. */
function groundShadow(cx: number, cy: number, reach: number): MarkerPart {
  return { d: ellipse(cx, cy, reach, reach * 0.3), fill: `${hexOf("ink", 900)}33` };
}

/** A highlight along the upper left of a face, and a dot after it. */
function sheen(x: number, y: number, length: number): MarkerPart[] {
  return [
    { d: roundedRect(x, y, length, 1.5, 0.75), fill: LIGHT },
    { d: circle(round(x + length + 1.7), y + 0.75, 0.75), fill: LIGHT },
  ];
}

type Face = { eyes: string; mouth: string; blush: boolean };

/** Two eyes with a catchlight each, a small smile and pink cheeks, centred on `cx`. */
function face(cx: number, cy: number, { eyes, mouth, blush }: Face): MarkerPart[] {
  const gap = 3.7;
  const cheeks: MarkerPart[] = blush
    ? [
        { d: ellipse(round(cx - gap - 2.4), cy + 2.6, 1.7, 0.95), fill: BLUSH },
        { d: ellipse(round(cx + gap + 2.4), cy + 2.6, 1.7, 0.95), fill: BLUSH },
      ]
    : [];
  return [
    ...cheeks,
    { d: ellipse(cx - gap, cy, 1.25, 1.65), fill: eyes },
    { d: ellipse(cx + gap, cy, 1.25, 1.65), fill: eyes },
    { d: circle(round(cx - gap + 0.45), cy - 0.6, 0.48), fill: PAPER },
    { d: circle(round(cx + gap + 0.45), cy - 0.6, 0.48), fill: PAPER },
    { d: `M${round(cx - 1.3)} ${round(cy + 2.3)}q1.3 1.2 2.6 0`, stroke: mouth, width: INNER_LINE },
  ];
}

const TAG_SIZE = { width: 28, height: 40 };
const PLATE = { x: 2.5, y: 2.5, w: 23, h: 16, r: 4.5 };
const PLATE_PATH = roundedRect(PLATE.x, PLATE.y, PLATE.w, PLATE.h, PLATE.r);
const PLATE_SHADE = lowerBand(PLATE.x, PLATE.y, PLATE.w, PLATE.h, PLATE.r, 14.6);
const STAKE = "M12.7 18.5h2.6v16.6l-1.3 2.6l-1.3-2.6z";

/** The tag as bare shapes, for drawing the motif in one colour on the website. */
export const TAG_OUTLINE = {
  ...TAG_SIZE,
  stake: "M12 17h4v18l-2 3l-2-3z",
  face: roundedRect(3, 3, 22, 14, 3),
  hole: circle(14, 10, 2.1),
} as const;

type TagColors = { face: string; shade: string; outline: string; stake: string; eyes: string; ring?: string };

function tag(colors: TagColors): MarkerShape {
  const ring: MarkerPart[] = colors.ring
    ? [{ d: roundedRect(0.6, 0.6, 26.8, 19.8, 6.2), fill: `${colors.ring}55`, stroke: colors.ring, width: 1.6 }]
    : [];
  return {
    ...TAG_SIZE,
    parts: [
      groundShadow(14, 37.9, 6),
      { d: STAKE, fill: colors.stake, stroke: colors.outline, width: INNER_LINE },
      ...ring,
      { d: PLATE_PATH, fill: colors.face },
      { d: PLATE_SHADE, fill: colors.shade },
      { d: PLATE_PATH, stroke: colors.outline, width: OUTLINE },
      ...sheen(5.4, 4.6, 5.2),
      ...face(14, 10.2, { eyes: colors.eyes, mouth: colors.outline, blush: true }),
    ],
  };
}

const TICKET = "M2.5 2.5H25.5V7.6A2.4 2.4 0 0 0 25.5 12.4V18H2.5V12.4A2.4 2.4 0 0 0 2.5 7.6Z";
const TICKET_SHADE = "M2.5 14.6H25.5V18H2.5Z";

const event: MarkerShape = {
  ...TAG_SIZE,
  parts: [
    groundShadow(14, 37.9, 6),
    {
      d: "M12.8 20.6h2.4v3.6h-2.4zM12.8 26.2h2.4v3.6h-2.4zM12.8 31.8h2.4v3.4l-1.2 2.4l-1.2-2.4z",
      fill: hexOf("clay", 600),
      stroke: hexOf("clay", 800),
      width: INNER_LINE,
    },
    { d: TICKET, fill: hexOf("clay", 500) },
    { d: TICKET_SHADE, fill: hexOf("clay", 600) },
    { d: TICKET, stroke: hexOf("clay", 800), width: OUTLINE },
    { d: "M9 5.4v1.8M9 9.3v1.8M9 13.2v1.8", stroke: `${PAPER}cc`, width: 1.1 },
    { d: star(17.4, 10.2, 4, 1.75), fill: PAPER, stroke: hexOf("clay", 800), width: INNER_LINE },
    ...sheen(4.6, 4.4, 2.6),
    { d: glint(25.2, 2.6, 2.6), fill: PAPER, stroke: hexOf("clay", 800), width: 0.6 },
  ],
};

const ROOF = "M1.5 20.6Q4.4 21.9 7 21.6H25Q27.6 21.9 30.5 20.6Q25.6 19.2 22.6 12.6H9.4Q6.4 19.2 1.5 20.6Z";
const ROOF_SHADE = "M1.5 20.6Q4.4 21.9 7 21.6H25Q27.6 21.9 30.5 20.6Q28.8 20.1 27.4 19.1H4.6Q3.2 20.1 1.5 20.6Z";
const WALL = "M6.5 20.8H25.5V35H6.5Z";

const place: MarkerShape = {
  width: 32,
  height: 40,
  parts: [
    groundShadow(16, 36.4, 12.5),
    { d: WALL, fill: PAPER },
    { d: "M20.5 20.8H25.5V35H20.5Z", fill: hexOf("land", 200) },
    { d: WALL, stroke: hexOf("land", 500), width: OUTLINE },
    { d: "M21.4 24.2h3.2v3.2h-3.2zM23 24.2v3.2M21.4 25.8h3.2", fill: hexOf("brand", 700), stroke: hexOf("brand", 950), width: 0.6 },
    { d: "M12.6 25.4H19.4V35H12.6Z", fill: hexOf("clay", 500), stroke: hexOf("clay", 800), width: INNER_LINE },
    { d: "M16 25.4V30.6", stroke: hexOf("clay", 800), width: INNER_LINE },
    { d: "M9.6 22.2V23.6", stroke: hexOf("brand", 950), width: 0.7 },
    { d: ellipse(9.6, 26.2, 1.9, 2.6), fill: hexOf("clay", 500), stroke: hexOf("clay", 800), width: 0.8 },
    { d: "M8.1 24.9h3M8.1 27.5h3", stroke: hexOf("clay", 800), width: 0.6 },
    { d: ROOF, fill: hexOf("brand", 800) },
    { d: ROOF_SHADE, fill: hexOf("brand", 950) },
    { d: ROOF, stroke: hexOf("brand", 950), width: OUTLINE },
    { d: roundedRect(8.4, 10.9, 15.2, 2.2, 1.1), fill: hexOf("brand", 900), stroke: hexOf("brand", 950), width: INNER_LINE },
    { d: "M9.2 17.8Q10.6 15.6 11.4 13.6", stroke: `${PAPER}8c`, width: 1 },
  ],
};

const BACK_TAG = { width: 18, height: 12, radius: 3.2 };
const FRONT_TAG = { x: 8, y: 9, width: 28, height: 17, radius: 4.2 };

/** A friend at the back of the handful, leaning away from the middle, looking over the front tag. */
function backTag(cx: number, lean: number): MarkerPart[] {
  const { width, height, radius } = BACK_TAG;
  const outline = hexOf("green", 900);
  const plate = tiltedRect(cx, 9.4, width, height, radius, lean);
  const at = turned(cx, 9.4, lean);
  const eye = (x: number) => {
    const [ex, ey] = at(x, -1.6);
    return ellipse(ex, ey, 1, 1.3);
  };
  return [
    { d: plate, fill: hexOf("green", 600), stroke: outline, width: OUTLINE },
    { d: `${eye(-3)}${eye(3)}`, fill: hexOf("green", 950) },
  ];
}

const FRONT_PATH = roundedRect(FRONT_TAG.x, FRONT_TAG.y, FRONT_TAG.width, FRONT_TAG.height, FRONT_TAG.radius);
const FRONT_SHADE = lowerBand(FRONT_TAG.x, FRONT_TAG.y, FRONT_TAG.width, FRONT_TAG.height, FRONT_TAG.radius, 21.6);

const cluster: MarkerShape = {
  width: 44,
  height: 42,
  parts: [
    groundShadow(22, 39.7, 8),
    { d: "M20.7 25h2.6v12.4l-1.3 2.4l-1.3-2.4z", fill: hexOf("green", 700), stroke: hexOf("green", 900), width: INNER_LINE },
    ...backTag(14, -12),
    ...backTag(30, 12),
    { d: FRONT_PATH, fill: hexOf("green", 600) },
    { d: FRONT_SHADE, fill: hexOf("green", 700) },
    { d: FRONT_PATH, stroke: hexOf("green", 900), width: OUTLINE },
    ...sheen(11, 11, 5),
  ],
};

/** How much larger than their drawing the markers stand on the map, so a face can be read at a glance. */
export const MAP_MARKER_SCALE = 1.25;

/** Where the count sits on the front tag of a handful, measured up from the bottom of the marker. */
export const CLUSTER_COUNT_RISE = cluster.height - (FRONT_TAG.y + FRONT_TAG.height / 2);

export const MARKERS: Record<MarkerKind, MarkerShape> = {
  person: tag({
    face: hexOf("green", 500),
    shade: hexOf("green", 600),
    outline: hexOf("green", 900),
    stake: hexOf("green", 700),
    eyes: hexOf("green", 950),
  }),
  "person-selected": tag({
    face: hexOf("brand", 700),
    shade: hexOf("brand", 800),
    outline: hexOf("brand", 950),
    stake: hexOf("brand", 900),
    eyes: PAPER,
    ring: hexOf("amber", 400),
  }),
  event,
  place,
  cluster,
};
