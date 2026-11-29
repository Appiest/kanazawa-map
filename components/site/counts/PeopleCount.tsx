import { MarkerGlyph } from "@/components/ui/MarkerGlyph";

/** The count beside the tag it counts. Nothing at all until somebody is on the map. */
export function PeopleCount({ people }: { people: number | null }) {
  if (!people) return null;
  return (
    <p className="flex items-end gap-3">
      <MarkerGlyph kind="person" height={52} />
      <span className="type-title tabular leading-none">{people.toLocaleString("en-US")}</span>
      <span className="type-note max-w-28 pb-1 text-frame-text-muted">{people === 1 ? "person is" : "people are"} on the map today</span>
    </p>
  );
}
