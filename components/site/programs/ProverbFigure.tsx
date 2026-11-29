import type { ProverbFigure as FigureName } from "@/lib/site/programs";

/** Every drawing starts at the left edge of its box, so it lines up with the words set under it. */
const BOX = 160;

/** Ten arrows, each easy to snap, held as one bundle by a cord around the middle. */
function Arrows() {
  const shafts = Array.from({ length: 10 }, (_, index) => index - 4.5);
  return (
    <>
      {shafts.map((lean) => {
        const top = 80 + lean * 16.6;
        const foot = 80 + lean * 14.5;
        return (
          <g key={lean}>
            <path className="drawn" d={`M${top} 12L${80 + lean * 4.6} 80L${foot} 150`} />
            <path className="drawn" d={`M${top - 5} 24L${top} 12L${top + 5} 24`} />
          </g>
        );
      })}
      <path className="drawn" d="M52 72Q80 64 108 72M52 88Q80 96 108 88" />
    </>
  );
}

/** A river in section: the surface moves, and each line below it lies flatter than the one above. */
function River() {
  return (
    <>
      {[0, 1, 2, 3, 4].map((depth) => {
        const y = 26 + depth * 28;
        const swell = 15 - depth * 3.6;
        return <path key={depth} className="drawn" d={`M3 ${y}Q29 ${y - swell} 54 ${y}T106 ${y}T157 ${y}`} />;
      })}
    </>
  );
}

/** A field of small days of study, and above them the one day with a teacher, larger than all of them. */
function Teacher() {
  const days = Array.from({ length: 54 }, (_, index) => ({ column: index % 9, row: Math.floor(index / 9) }));
  return (
    <>
      {days.map((day) => (
        <circle key={`${day.column}-${day.row}`} cx={5 + day.column * 18} cy={76 + day.row * 15.5} r={3.2} fill="currentColor" />
      ))}
      <circle className="drawn" cx={122} cy={34} r={30} />
      <circle cx={122} cy={34} r={6} fill="currentColor" />
    </>
  );
}

const FIGURES: Record<FigureName, () => React.JSX.Element> = { arrows: Arrows, river: River, teacher: Teacher };

/** The proverb paired with a program, drawn rather than only quoted. */
export function ProverbFigure({ name, className = "" }: { name: FigureName; className?: string }) {
  const Drawing = FIGURES[name];
  return (
    <svg viewBox={`0 0 ${BOX} ${BOX}`} className={className} aria-hidden>
      <Drawing />
    </svg>
  );
}
