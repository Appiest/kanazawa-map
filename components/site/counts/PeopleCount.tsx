import { MarkerGlyph } from "@/components/ui/MarkerGlyph";

/** The count beside the tag it counts. Nothing at all until somebody is on the map. */
export function PeopleCount({ people }: { people: number | null }) {
  if (!people) return null;
  return (
    <p className="flex flex-wrap items-baseline gap-x-3">
      <MarkerGlyph kind="person" height={52} />
      <span className="type-title tabular">{people.toLocaleString("en-US")}</span>
      <span className="text-base text-frame-text-muted">{people === 1 ? "person is" : "people are"} on the map today</span>
    </p>
  );
}
