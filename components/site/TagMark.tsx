import { TAG_OUTLINE } from "@/styles/markers";

type Props = { height?: number; className?: string };

/**
 * The plant tag from the map in one color, with a real hole punched through
 * it and a stake thick enough to hold its own beside the website's heavier
 * lines. The website uses it wherever something is marked or rooted: the
 * current page, a list item, a person counted.
 */
export function TagMark({ height = 22, className = "" }: Props) {
  return (
    <svg
      viewBox={`0 0 ${TAG_OUTLINE.width} ${TAG_OUTLINE.height}`}
      height={height}
      width={(height * TAG_OUTLINE.width) / TAG_OUTLINE.height}
      className={`shrink-0 ${className}`}
      fill="currentColor"
      aria-hidden
    >
      <path d={TAG_OUTLINE.stake} />
      <path d={`${TAG_OUTLINE.face}${TAG_OUTLINE.hole}`} fillRule="evenodd" />
    </svg>
  );
}
