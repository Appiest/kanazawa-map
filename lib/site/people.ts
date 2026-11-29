import { countPins } from "@/lib/pins/repository";

/** How many people are on the map, or null when the database cannot say. A page still renders without the number. */
export async function peopleOnMap(): Promise<number | null> {
  try {
    return await countPins();
  } catch {
    return null;
  }
}
