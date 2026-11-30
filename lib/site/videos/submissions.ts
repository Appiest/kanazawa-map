import { randomUUID } from "node:crypto";
import { sendEmail } from "@/lib/email/send";
import { publicOrigin } from "@/lib/paths";
import { RequestFailure } from "@/lib/server/failure";
import { partCount, type StartUpload } from "./schema";
import { finishMultipart, objectSize, putJson, signPart, startMultipart } from "./storage";
import { seal, unseal, watchSignature } from "./tickets";

/** Long enough for a slow phone connection to send 500 MB. */
const UPLOAD_SECONDS = 6 * 3600;
const UPLOAD_PURPOSE = "upload";

type Person = Pick<StartUpload, "firstName" | "lastName" | "email" | "handle">;

/** Everything about one submission, sealed into the note the browser carries from start to finish. */
type Ticket = {
  id: string;
  uploadId: string;
  person: Person;
  file: StartUpload["file"];
  expires: number;
};

export const videoKey = (id: string) => `submissions/${id}/video`;
export const detailsKey = (id: string) => `submissions/${id}/details.json`;

export type StartedUpload = { ticket: string; partBytes: number; parts: string[] };

export async function startSubmission(upload: StartUpload): Promise<StartedUpload> {
  const id = randomUUID();
  const contentType = upload.file.type || "video/mp4";
  const uploadId = await startMultipart(videoKey(id), contentType);
  const count = partCount(upload.file.size);
  const parts = await Promise.all(
    Array.from({ length: count }, (_, index) => signPart(videoKey(id), uploadId, index + 1, UPLOAD_SECONDS)),
  );
  const { firstName, lastName, email, handle } = upload;
  const ticket = seal<Ticket>(UPLOAD_PURPOSE, {
    id,
    uploadId,
    person: { firstName, lastName, email, handle },
    file: upload.file,
    expires: Date.now() + UPLOAD_SECONDS * 1000,
  });
  return { ticket, partBytes: Math.ceil(upload.file.size / count), parts };
}

function openTicket(note: string, etagCount: number): Ticket {
  const ticket = unseal<Ticket>(UPLOAD_PURPOSE, note);
  if (!ticket || ticket.expires < Date.now()) throw new RequestFailure(400, "This upload has expired. Send the video again.");
  if (etagCount !== partCount(ticket.file.size)) throw new RequestFailure(400, "Part of the video did not arrive. Send it again.");
  return ticket;
}

export async function finishSubmission(note: string, etags: string[]): Promise<void> {
  const ticket = openTicket(note, etags.length);
  await finishMultipart(videoKey(ticket.id), ticket.uploadId, etags);
  const stored = await objectSize(videoKey(ticket.id));
  if (stored !== ticket.file.size) throw new RequestFailure(400, "The video arrived incomplete. Send it again.");

  const details = { ...ticket.person, file: ticket.file, receivedAt: new Date().toISOString(), consent: true };
  await putJson(detailsKey(ticket.id), details);
  await notifyOfVideo(ticket);
}

const megabytes = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

/** Tells the organization a video came in. The video is already stored, so a failed email never fails the upload. */
async function notifyOfVideo({ id, person, file }: Ticket): Promise<void> {
  const to = process.env.SIGNUP_NOTIFY_TO;
  if (!to) return;
  const watch = `${publicOrigin()}/api/videos/${id}?signature=${watchSignature(id)}`;
  await sendEmail({
    to,
    replyTo: person.email,
    subject: `Immigrant Influencer video: ${person.firstName} ${person.lastName}`,
    text: [
      `Name: ${person.firstName} ${person.lastName}`,
      `Email: ${person.email}`,
      `Handle to tag: ${person.handle || "Not given"}`,
      `File: ${file.name}, ${megabytes(file.size)}`,
      "They agreed that Nikkei Nexus may post and share the video and credit them by name.",
      "",
      `Watch or download it: ${watch}`,
    ].join("\n"),
  });
}
