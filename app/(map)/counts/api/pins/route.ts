import { keepKnown } from "@/lib/interests";
import { encodePins } from "@/lib/pins/format";
import { savePin } from "@/lib/pins/mine";
import { newPinSchema } from "@/lib/pins/schemas";
import { failureResponse } from "@/lib/server/failure";
import { bearerToken, readJson } from "@/lib/server/request";
import { cachedPinPoints, pinsChanged, UNCACHED } from "@/lib/pins/cached";

/**
 * Every pin on the map as packed binary. A worker decodes it off the main
 * thread, so panning never waits on JSON parsing. The answer comes from the
 * server's data cache, which every change to a pin clears, so a new tag shows
 * to the next person who loads the map.
 */
export async function GET(request: Request) {
  const asked = new URL(request.url).searchParams.get("interests") ?? "";
  const interests = keepKnown(asked.split(",").filter(Boolean));

  try {
    const pins = await cachedPinPoints([...interests].sort());
    const body = encodePins(pins);
    return new Response(body as BodyInit, {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Length": String(body.byteLength),
        ...UNCACHED,
        "X-Pin-Count": String(pins.length),
        Vary: "Accept-Encoding",
      },
    });
  } catch (cause) {
    return failureResponse(cause);
  }
}

export async function POST(request: Request) {
  const parsed = newPinSchema.safeParse(await readJson(request));
  if (!parsed.success) {
    return Response.json({ error: "Check the pin details and try again." }, { status: 400 });
  }

  try {
    const saved = await savePin(parsed.data, bearerToken(request));
    pinsChanged();
    return Response.json(saved, { status: 201 });
  } catch (cause) {
    return failureResponse(cause);
  }
}
