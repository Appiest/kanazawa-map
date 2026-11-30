import { cachedPinCount, UNCACHED } from "@/lib/pins/cached";
import { failureResponse } from "@/lib/server/failure";

/**
 * How many people are on the map, for anything outside the site that shows the
 * count. It comes from the same cache as the map, so it changes the moment a
 * tag is added or removed.
 */
export async function GET() {
  try {
    return Response.json({ people: await cachedPinCount() }, { headers: UNCACHED });
  } catch (cause) {
    return failureResponse(cause);
  }
}
