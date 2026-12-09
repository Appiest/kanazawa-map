import { MARKERS, type MarkerKind, type MarkerPart } from "@/styles/markers";

/** A marker's parts as SVG paths, for anything that draws one inline. */
export function MarkerPaths({ parts }: { parts: readonly MarkerPart[] }) {
  return parts.map((part, index) => (
    <path
      key={`${index}-${part.d}`}
      d={part.d}
      fill={part.fill ?? "none"}
      stroke={part.stroke}
      strokeWidth={part.width}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ));
}

/** A map marker at the size of a line of text, for legends and lists. */
export function MarkerGlyph({ kind, height = 22, className = "" }: { kind: MarkerKind; height?: number; className?: string }) {
  const shape = MARKERS[kind];
  return (
    <svg
      viewBox={`0 0 ${shape.width} ${shape.height}`}
      height={height}
      width={(height * shape.width) / shape.height}
      className={`shrink-0 ${className}`}
      aria-hidden
    >
      <MarkerPaths parts={shape.parts} />
    </svg>
  );
}
