import type { CSSProperties } from "react";
import sprite from "@/assets/site/polaroids.webp";
import { HERO } from "@/lib/site/home";

/** The sheet in assets/site/polaroids.webp: 21 square photos, seven to a row. */
const SHEET = { columns: 7, rows: 3 };

/** A print is this wide, as a share of the pile, and a fifth taller than wide, like an instant photo. */
const PRINT_WIDTH = 18.5;

type Print = { x: number; y: number; lean: number };

/**
 * Where each print lies, as a share of the pile's width and height, and how
 * far it is turned. Four loose rows, each laid over the one above, and the
 * last two prints slid off toward the corner.
 */
const PILE: Print[] = [
  { x: 9, y: 1, lean: -7 }, { x: 25, y: 3, lean: 4 }, { x: 41, y: 0, lean: -3 }, { x: 57, y: 2, lean: 6 }, { x: 73, y: 4, lean: -5 },
  { x: 0, y: 23, lean: 5 }, { x: 16, y: 21, lean: -4 }, { x: 33, y: 24, lean: 3 }, { x: 49, y: 22, lean: -6 }, { x: 65, y: 25, lean: 4 }, { x: 81, y: 23, lean: 8 },
  { x: 8, y: 45, lean: -5 }, { x: 24, y: 47, lean: 6 }, { x: 40, y: 44, lean: -2 }, { x: 57, y: 47, lean: 5 }, { x: 73, y: 46, lean: -7 },
  { x: 1, y: 68, lean: 6 }, { x: 18, y: 70, lean: -4 }, { x: 35, y: 68, lean: 3 },
  { x: 54, y: 72, lean: -11 }, { x: 74, y: 70, lean: 13 },
];

function spriteCell(index: number): CSSProperties {
  const column = index % SHEET.columns;
  const row = Math.floor(index / SHEET.columns);
  return {
    backgroundImage: `url(${sprite.src})`,
    backgroundSize: `${SHEET.columns * 100}% ${SHEET.rows * 100}%`,
    backgroundPosition: `${(column / (SHEET.columns - 1)) * 100}% ${(row / (SHEET.rows - 1)) * 100}%`,
  };
}

/** Prints lower in the pile sit nearer the viewer, so they move further with the pointer. */
function placement(print: Print, index: number): CSSProperties {
  return {
    left: `${print.x}%`,
    top: `${print.y}%`,
    width: `${PRINT_WIDTH}%`,
    "--lean": `${print.lean}deg`,
    "--depth": -(14 + print.y * 0.36),
    "--layer": index + 1,
    "--order": index,
  } as CSSProperties;
}

function Polaroid({ print, index }: { print: Print; index: number }) {
  return (
    <div className="polaroid drifts absolute" style={placement(print, index)}>
      <div className="polaroid-print rounded-tag bg-bg-surface shadow-lg" style={{ padding: "6% 6% 20%" }}>
        <div className="aspect-square outline-1 -outline-offset-1 outline-black/10" style={spriteCell(index)} />
      </div>
    </div>
  );
}

/**
 * The people of the community as a pile of instant photos. Every print is
 * whole and its own object, so the pile can lie across the edge of the
 * section below instead of being cut by it.
 */
export function PolaroidPile({ className = "" }: { className?: string }) {
  return (
    <div role="img" aria-label={HERO.collageAlt} className={`relative w-full ${className}`} style={{ aspectRatio: "100 / 80" }}>
      {PILE.map((print, index) => (
        <Polaroid key={`${print.x}-${print.y}`} print={print} index={index} />
      ))}
    </div>
  );
}
