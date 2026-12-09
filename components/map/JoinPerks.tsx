import { MarkerGlyph } from "@/components/ui/MarkerGlyph";
import { JOIN_PERKS } from "@/lib/content";

const LAYOUT = {
  /** Marks above their words in two even columns on a narrow map, one line on a wide one. Sized by the map, not the window. */
  line: { list: "grid grid-cols-2 gap-2 @2xl:flex @2xl:items-center @2xl:gap-5", item: "@2xl:flex-row @2xl:gap-2 @2xl:text-left" },
  /** Always marks above words, for a panel too narrow for one line. */
  columns: { list: "grid grid-cols-2 gap-2", item: "" },
};

/** What joining gives, each beside the mark it puts on the map. */
export function JoinPerks({ layout = "line", className = "" }: { layout?: keyof typeof LAYOUT; className?: string }) {
  return (
    <ul className={`${LAYOUT[layout].list} ${className}`}>
      {JOIN_PERKS.map((perk) => (
        <li key={perk.mark} className={`flex flex-col items-center gap-1 text-center ${LAYOUT[layout].item}`}>
          <span className="flex h-7 w-7 items-end justify-center">
            <MarkerGlyph kind={perk.mark} height={28} />
          </span>
          <span className="text-sm leading-tight font-medium text-text-primary">{perk.label}</span>
        </li>
      ))}
    </ul>
  );
}
