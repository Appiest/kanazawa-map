import type { ProverbFigure as FigureName } from "@/lib/site/programs";

const STROKE = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Ten arrows, each easy to snap, held as one bundle by a cord around the middle. */
function Arrows() {
  const shafts = Array.from({ length: 10 }, (_, index) => (index - 4.5) * 8);
  return (
    <>
      {shafts.map((lean) => {
        const top = 80 + lean * 1.7;
        const foot = 80 + lean * 1.5;
        return (
          <g key={lean}>
            <path d={`M${top} 10L${80 + lean * 0.5} 80L${foot} 150`} {...STROKE} />
            <path d={`M${top - 4} 19L${top} 10L${top + 4} 19`} {...STROKE} />
            <path d={`M${foot - 4} 142L${foot} 150L${foot + 4} 142`} {...STROKE} />
          </g>
        );
      })}
      <path d="M56 75Q80 69 104 75M56 85Q80 91 104 85" {...STROKE} strokeWidth={3} />
    </>
  );
}

/** A river in section: the surface moves, and each line below it lies flatter than the one above. */
function River() {
  const layers = [0, 1, 2, 3, 4, 5];
  return (
    <>
      {layers.map((depth) => {
        const y = 22 + depth * 23;
        const swell = 13 - depth * 2.5;
        return (
          <path
            key={depth}
            d={`M6 ${y}Q31 ${y - swell} 55 ${y}T104 ${y}T154 ${y}`}
            {...STROKE}
            strokeWidth={1 + depth * 0.45}
          />
        );
      })}
    </>
  );
}

/** A field of small days of study, and above them the one day with a teacher, larger than all of them. */
function Teacher() {
  const days = Array.from({ length: 77 }, (_, index) => ({ column: index % 11, row: Math.floor(index / 11) }));
  return (
    <>
      {days.map((day) => (
        <circle key={`${day.column}-${day.row}`} cx={10 + day.column * 14} cy={80 + day.row * 12} r={1.8} fill="currentColor" />
      ))}
      <circle cx={112} cy={36} r={30} {...STROKE} />
      <circle cx={112} cy={36} r={4} fill="currentColor" />
    </>
  );
}

const FIGURES: Record<FigureName, () => React.JSX.Element> = { arrows: Arrows, river: River, teacher: Teacher };

/** The proverb paired with a program, drawn rather than only quoted. */
export function ProverbFigure({ name, className = "" }: { name: FigureName; className?: string }) {
  const Drawing = FIGURES[name];
  return (
    <svg viewBox="0 0 160 160" className={className} aria-hidden>
      <Drawing />
    </svg>
  );
}
