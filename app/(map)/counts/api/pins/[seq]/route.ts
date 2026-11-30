import { cachedPinDetail, UNCACHED } from "@/lib/pins/cached";
import { failureResponse, RequestFailure } from "@/lib/server/failure";
import { pinNumber } from "@/lib/server/request";

/**
 * Card content for one pin, fetched when someone opens it and prefetched on
 * hover. A change to the pin, or a moderator taking it down, shows at once.
 */
export async function GET(_request: Request, context: { params: Promise<{ seq: string }> }) {
  try {
    const pin = await cachedPinDetail(pinNumber((await context.params).seq));
    if (!pin) throw new RequestFailure(404, "That pin is no longer on the map.");

    return Response.json(pin, { headers: UNCACHED });
  } catch (cause) {
    return failureResponse(cause);
  }
}
