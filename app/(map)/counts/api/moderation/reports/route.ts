import { z } from "zod";
import { listPendingEvents, reviewEvent } from "@/lib/gatherings/review";
import { promoteListedAdmin } from "@/lib/moderation/admins";
import { dismissReport, isModerator, listOpenReports, removePin } from "@/lib/moderation/repository";
import { pinsChanged } from "@/lib/pins/cached";
import { failureResponse, RequestFailure } from "@/lib/server/failure";
import { bearerToken, readJson } from "@/lib/server/request";

/**
 * Both verbs answer the same way to somebody who is not a moderator, so this
 * route reveals nothing about whether there is a queue at all.
 */
const NOT_YOURS = new RequestFailure(404, "Not available.");

async function requireModerator(request: Request): Promise<string> {
  const token = bearerToken(request);
  if (!token) throw NOT_YOURS;
  if (await isModerator(token)) return token;
  if (await promoteListedAdmin(token)) return token;
  throw NOT_YOURS;
}

export async function GET(request: Request) {
  try {
    const token = await requireModerator(request);
    const [reports, events] = await Promise.all([listOpenReports(token), listPendingEvents(token)]);
    return Response.json({ reports, events }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (cause) {
    return failureResponse(cause);
  }
}

const action = z.discriminatedUnion("action", [
  z.object({ action: z.literal("dismiss"), reportId: z.string().uuid() }),
  z.object({ action: z.literal("remove"), seq: z.number().int().positive(), ban: z.boolean().default(false) }),
  z.object({
    action: z.literal("review"),
    seq: z.number().int().positive(),
    approve: z.boolean(),
    note: z.string().trim().max(500).nullable().default(null),
  }),
]);

type Action = z.infer<typeof action>;

const HANDLERS: { [Name in Action["action"]]: (token: string, taken: Extract<Action, { action: Name }>) => Promise<void> } = {
  dismiss: (token, taken) => dismissReport(token, taken.reportId),
  remove: async (token, taken) => {
    await removePin(token, taken.seq, taken.ban);
    pinsChanged();
  },
  review: (token, taken) => reviewEvent(token, { seq: taken.seq, approve: taken.approve, note: taken.note || null }),
};

function run(token: string, taken: Action): Promise<void> {
  return (HANDLERS[taken.action] as (token: string, taken: Action) => Promise<void>)(token, taken);
}

export async function POST(request: Request) {
  try {
    const token = await requireModerator(request);
    const parsed = action.safeParse(await readJson(request));
    if (!parsed.success) throw new RequestFailure(400, "Unknown action.");

    await run(token, parsed.data);
    return Response.json({ done: true });
  } catch (cause) {
    return failureResponse(cause);
  }
}
