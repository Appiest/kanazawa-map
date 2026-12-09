import { searchAddresses } from "@/lib/events/addressSearch";
import { callerClient } from "@/lib/server/callerClient";
import { assertNoDatabaseError, failureResponse, RequestFailure } from "@/lib/server/failure";
import { bearerToken } from "@/lib/server/request";
import { isSupabaseConfigured } from "@/lib/supabase/server";

/** Development without Supabase has no accounts, so there is nobody to count. */
async function takeSearchAllowance(request: Request): Promise<void> {
  if (!isSupabaseConfigured && process.env.NODE_ENV !== "production") return;
  const { error } = await callerClient(bearerToken(request)).rpc("note_address_search");
  assertNoDatabaseError(error);
}

/** Address suggestions for an event, for signed-in people only, from a daily allowance. */
export async function GET(request: Request) {
  try {
    const query = (new URL(request.url).searchParams.get("q") ?? "").trim();
    if (query.length < 3 || query.length > 120) throw new RequestFailure(400, "Type at least three letters of the address.");
    await takeSearchAllowance(request);
    return Response.json(
      { matches: await searchAddresses(query) },
      { headers: { "Cache-Control": "private, max-age=3600" } },
    );
  } catch (cause) {
    return failureResponse(cause);
  }
}
