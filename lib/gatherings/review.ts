import { APP_NAME } from "@/lib/config";
import { notifyModerators } from "@/lib/email/moderators";
import { sendEmail } from "@/lib/email/send";
import { countsUrl } from "@/lib/paths";
import { callerClient } from "@/lib/server/callerClient";
import { assertNoDatabaseError } from "@/lib/server/failure";
import { serviceClient } from "@/lib/supabase/server";
import { CONTACT_EMAIL } from "@/lib/site/links";
import type { Gathering } from "./repository";

export type PendingEvent = {
  seq: number;
  title: string;
  place: string;
  note: string | null;
  lng: number;
  lat: number;
  startsAt: string;
  postedAt: string;
  postedBy: string | null;
};

type PendingRow = {
  seq: number;
  title: string;
  place: string;
  note: string | null;
  lng: number;
  lat: number;
  starts_at: string;
  created_at: string;
  host_name: string | null;
};

function toPending(row: PendingRow): PendingEvent {
  return {
    seq: row.seq,
    title: row.title,
    place: row.place,
    note: row.note,
    lng: row.lng,
    lat: row.lat,
    startsAt: row.starts_at,
    postedAt: row.created_at,
    postedBy: row.host_name,
  };
}

/** Pacific time, because Nikkei Nexus reviews from Los Angeles. */
function whenText(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "America/Los_Angeles",
  });
}

export async function listPendingEvents(accessToken: string): Promise<PendingEvent[]> {
  const { data, error } = await callerClient(accessToken).rpc("moderation_pending_events");
  assertNoDatabaseError(error);
  return ((data ?? []) as PendingRow[]).map(toPending);
}

/** Resend's test inbox, which the end-to-end test signs up with. Its events should not reach real admins. */
const TEST_INBOX = "@resend.dev";

async function postedByTestAccount(accessToken: string): Promise<boolean> {
  const supabase = serviceClient();
  if (!supabase) return false;
  const { data } = await supabase.auth.getUser(accessToken);
  return data.user?.email?.endsWith(TEST_INBOX) ?? false;
}

/** Asks Nikkei Nexus to review a new event. A failed email never fails the post. */
export async function askForReview(accessToken: string, event: Gathering): Promise<void> {
  if (await postedByTestAccount(accessToken)) return;
  await notifyModerators(`New event to review: ${event.title}`, [
    `Somebody posted an event on ${APP_NAME}. It stays off the map until one of you approves it.`,
    "",
    `What: ${event.title}`,
    `Where: ${event.place}`,
    `When: ${whenText(event.startsAt)} (Pacific)`,
    ...(event.note ? [`Details: ${event.note}`] : []),
  ]);
}

type Decision = { seq: number; approve: boolean; note: string | null };

function decisionEmail(title: string, decision: Decision): { subject: string; text: string } {
  if (decision.approve) {
    return {
      subject: `Your event is on the ${APP_NAME} map`,
      text: [
        `Nikkei Nexus approved "${title}". Everyone on the map can see it now.`,
        "",
        `See it on the map: ${countsUrl("/map")}`,
      ].join("\n"),
    };
  }
  return {
    subject: `Your event was not approved for the ${APP_NAME} map`,
    text: [
      `Nikkei Nexus did not approve "${title}", so it will not show on the map.`,
      ...(decision.note ? ["", `Their note: ${decision.note}`] : []),
      "",
      `If you think this was a mistake, write to the Nikkei Nexus team at ${CONTACT_EMAIL}.`,
    ].join("\n"),
  };
}

async function posterAddress(posterId: string): Promise<string | null> {
  const supabase = serviceClient();
  if (!supabase) return null;
  const { data, error } = await supabase.auth.admin.getUserById(posterId);
  if (error) return null;
  return data.user?.email ?? null;
}

async function tellPoster(posterId: string, title: string, decision: Decision): Promise<void> {
  const to = await posterAddress(posterId);
  if (!to) return;
  const email = decisionEmail(title, decision);
  const sent = await sendEmail({ to, ...email });
  if (!sent) console.error("[events] could not email the poster about event", decision.seq);
}

/** Approves or turns down a pending event, then emails the person who posted it. */
export async function reviewEvent(accessToken: string, decision: Decision): Promise<void> {
  const pending = await listPendingEvents(accessToken);
  const title = pending.find((event) => event.seq === decision.seq)?.title ?? "your event";
  const { data, error } = await callerClient(accessToken).rpc("moderation_review_event", {
    p_seq: decision.seq,
    p_approve: decision.approve,
    p_note: decision.note,
  });
  assertNoDatabaseError(error);
  if (typeof data === "string") await tellPoster(data, title, decision);
}
