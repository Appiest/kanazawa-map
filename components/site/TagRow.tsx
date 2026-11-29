import { TagMark } from "./TagMark";

/** Where each tag stands along the line, as a share of its width, and how tall it grew. */
const PLANTED = [
  { at: 4, height: 22 }, { at: 9, height: 30 }, { at: 17, height: 18 }, { at: 23, height: 26 },
  { at: 34, height: 20 }, { at: 41, height: 32 }, { at: 47, height: 22 }, { at: 58, height: 28 },
  { at: 63, height: 18 }, { at: 72, height: 24 }, { at: 79, height: 34 }, { at: 86, height: 20 },
  { at: 93, height: 26 },
];

/**
 * A line of ground with tags pushed into it, the way pins gather on the map.
 * It closes a page: the tags stand in the section above, on the line where
 * the footer begins.
 */
export function TagRow({ className = "" }: { className?: string }) {
  return (
    <div className={`ground relative h-10 ${className}`} aria-hidden>
      {PLANTED.map((tag) => (
        <span key={tag.at} className="absolute bottom-0 -translate-x-1/2" style={{ left: `${tag.at}%` }}>
          <TagMark height={tag.height} />
        </span>
      ))}
    </div>
  );
}
