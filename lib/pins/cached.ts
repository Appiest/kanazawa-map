import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import type { InterestId } from "@/lib/interests";
import { countPins, findPinDetail, findPinDetails, listPinPoints } from "./repository";

/**
 * Every read of the map's pins goes through the server's data cache under one
 * tag, so the database answers once per change rather than once per visitor.
 * Every write clears the tag at once, so the next person to load the map sees
 * a new, moved or removed tag straight away. The browser and the edge do not
 * cache these answers; the data cache is the only copy.
 */
const PINS_TAG = "pins";

/** Seen on the website's pages: the count beside the map. */
const PAGES_WITH_THE_COUNT = ["/", "/counts"];

/** A safety net for a change that reached the database some other way, such as the Supabase dashboard. */
const AT_MOST_SECONDS = 300;

const cached = <A extends unknown[], R>(read: (...args: A) => Promise<R>, name: string) =>
  unstable_cache(read, [name], { tags: [PINS_TAG], revalidate: AT_MOST_SECONDS });

export const cachedPinPoints = cached((interests: InterestId[]) => listPinPoints(interests), "pin-points");
export const cachedPinDetail = cached((seq: number) => findPinDetail(seq), "pin-detail");
export const cachedPinDetails = cached((seqs: number[]) => findPinDetails(seqs), "pin-details");
export const cachedPinCount = cached(() => countPins(), "pin-count");

/** Call after any change to a pin. The next read of any of the above goes to the database. */
export function pinsChanged(): void {
  revalidateTag(PINS_TAG, { expire: 0 });
  for (const path of PAGES_WITH_THE_COUNT) revalidatePath(path);
}

/** The map's own answers are never kept by a browser or the edge; the data cache above is fresh by itself. */
export const UNCACHED = { "Cache-Control": "no-store" } as const;
