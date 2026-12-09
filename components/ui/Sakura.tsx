import type { CSSProperties } from "react";
import { hexOf } from "@/styles/palette";

const BARK = hexOf("bark", 800);
const BARK_EDGE = hexOf("bark", 900);
const BARK_LIGHT = hexOf("bark", 600);
const PETAL = hexOf("sakura", 100);
const PETAL_SHADE = hexOf("sakura", 300);
const PETAL_EDGE = hexOf("sakura", 500);
const HEART = hexOf("sakura", 400);
const STAMEN = hexOf("sakura", 700);
const POLLEN = hexOf("gold", 300);
const CALYX = hexOf("green", 600);

const round = (value: number) => Math.round(value * 100) / 100;

/** One petal pointing up from the flower's centre, with the notch at its tip that marks a cherry petal. */
function petalPath(r: number): string {
  const p = (x: number, y: number) => `${round(x * r)} ${round(y * r)}`;
  return `M0 0C${p(-0.62, -0.3)} ${p(-0.6, -0.98)} ${p(-0.16, -1)}L0 ${round(-0.84 * r)}L${p(0.16, -1)}C${p(0.6, -0.98)} ${p(0.62, -0.3)} 0 0Z`;
}

type Flower = { x: number; y: number; r: number; turn: number };
type Bud = { x: number; y: number; turn: number };

/** Five petals, a pink heart and five stamens. Outlined in a deeper pink, never black, like the markers. */
function Blossom({ x, y, r, turn }: Flower) {
  const petal = petalPath(r);
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      {[0, 72, 144, 216, 288].map((angle) => (
        <path key={angle} d={petal} transform={`rotate(${angle})`} fill={PETAL} stroke={PETAL_EDGE} strokeWidth={1.1} strokeLinejoin="round" />
      ))}
      <circle r={r * 0.46} fill={PETAL_SHADE} opacity={0.7} />
      <circle r={r * 0.2} fill={HEART} />
      {[18, 90, 162, 234, 306].map((angle) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <path d={`M0 0V${round(-0.42 * r)}`} stroke={STAMEN} strokeWidth={0.8} strokeLinecap="round" />
          <circle cy={-0.46 * r} r={Math.max(0.9, r * 0.07)} fill={POLLEN} />
        </g>
      ))}
    </g>
  );
}

function BudShape({ x, y, turn }: Bud) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <path d="M0 0C-3 -3 -3.4 -8 0 -11C3.4 -8 3 -3 0 0Z" fill={PETAL_SHADE} stroke={PETAL_EDGE} strokeWidth={1} />
      <path d="M-2.6 -1.2C-1.6 -3.4 1.6 -3.4 2.6 -1.2L0 1.6Z" fill={CALYX} />
    </g>
  );
}

/** A limb as a tapering run of strokes: a dark edge under the bark, and a pale line where the light falls. */
type Limb = { d: string; width: number };

const LIMBS: Limb[] = [
  { d: "M372 18C338 26 306 34 274 50", width: 11 },
  { d: "M274 50C246 64 214 70 182 74", width: 8 },
  { d: "M182 74C152 78 128 90 104 106", width: 5.5 },
  { d: "M104 106C90 115 78 124 64 136", width: 3.2 },
  { d: "M268 53C258 78 244 98 222 120", width: 4.5 },
  { d: "M222 120C212 130 204 140 196 154", width: 2.6 },
  { d: "M182 74C166 56 152 46 130 40", width: 3.4 },
  { d: "M318 34C314 56 306 70 294 84", width: 3.6 },
];

const FLOWERS: Flower[] = [
  { x: 300, y: 30, r: 15, turn: 8 },
  { x: 290, y: 84, r: 12, turn: 30 },
  { x: 244, y: 60, r: 13, turn: -12 },
  { x: 226, y: 104, r: 14, turn: 18 },
  { x: 198, y: 152, r: 11, turn: 40 },
  { x: 182, y: 70, r: 16, turn: 0 },
  { x: 140, y: 46, r: 12, turn: -20 },
  { x: 128, y: 92, r: 13, turn: 26 },
  { x: 92, y: 112, r: 11, turn: -8 },
  { x: 62, y: 138, r: 10, turn: 14 },
  { x: 338, y: 40, r: 11, turn: -30 },
];

const BUDS: Bud[] = [
  { x: 118, y: 38, turn: -60 },
  { x: 214, y: 132, turn: 200 },
  { x: 160, y: 96, turn: 160 },
  { x: 54, y: 132, turn: -110 },
  { x: 312, y: 96, turn: 170 },
];

/**
 * A cherry branch reaching in from the right, drawn the way the markers are:
 * flat colour, coloured outlines and one light from the upper left. It frames
 * the map from the corner of the page.
 */
export function SakuraBranch({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 372 170" className={className} style={style} aria-hidden>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {LIMBS.map((limb) => (
          <path key={`edge-${limb.d}`} d={limb.d} stroke={BARK_EDGE} strokeWidth={limb.width + 2.4} />
        ))}
        {LIMBS.map((limb) => (
          <path key={`bark-${limb.d}`} d={limb.d} stroke={BARK} strokeWidth={limb.width} />
        ))}
        {LIMBS.slice(0, 3).map((limb) => (
          <path key={`light-${limb.d}`} d={limb.d} stroke={BARK_LIGHT} strokeWidth={1.2} transform={`translate(0 ${-limb.width / 4})`} />
        ))}
      </g>
      {BUDS.map((bud) => (
        <BudShape key={`${bud.x}-${bud.y}`} {...bud} />
      ))}
      {FLOWERS.map((flower) => (
        <Blossom key={`${flower.x}-${flower.y}`} {...flower} />
      ))}
    </svg>
  );
}

/** Where each petal starts across the width, how long its fall takes and how far behind the first it sets off. */
const PETALS = [
  { left: 92, duration: 14, delay: 0, size: 14 },
  { left: 78, duration: 18, delay: 3, size: 11 },
  { left: 64, duration: 16, delay: 7, size: 13 },
  { left: 85, duration: 20, delay: 10, size: 10 },
  { left: 56, duration: 17, delay: 13, size: 12 },
  { left: 70, duration: 22, delay: 5, size: 9 },
];

const PETAL_D = petalPath(10);

/**
 * A few petals letting go of the branch and drifting down and to the left.
 * They are decoration, so they ignore the pointer, and anyone who has asked
 * for less motion sees none of them.
 */
export function FallingPetals({ className = "" }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden ${className}`} aria-hidden>
      {PETALS.map((petal) => (
        <svg
          key={petal.left}
          viewBox="-8 -11 16 12"
          width={petal.size}
          height={petal.size}
          className="absolute -top-6 animate-petal"
          style={{ left: `${petal.left}%`, animationDuration: `${petal.duration}s`, animationDelay: `${petal.delay}s` }}
        >
          <path d={PETAL_D} fill={PETAL} stroke={PETAL_EDGE} strokeWidth={1} />
        </svg>
      ))}
    </div>
  );
}
