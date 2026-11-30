import { cachedPinCount } from "@/lib/pins/cached";

/** How many people are on the map, or null when the database cannot say. A page still renders without the number. */
export async function peopleOnMap(): Promise<number | null> {
  try {
    return await cachedPinCount();
  } catch {
    return null;
  }
}
