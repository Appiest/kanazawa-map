import { failureResponse } from "@/lib/server/failure";
import { readJson } from "@/lib/server/request";
import { assertHuman } from "@/lib/site/videos/captcha";
import { finishUploadSchema, startUploadSchema } from "@/lib/site/videos/schema";
import { videoUploadsReady } from "@/lib/site/videos/storage";
import { finishSubmission, startSubmission } from "@/lib/site/videos/submissions";

const NOT_READY = Response.json(
  { error: "Video uploads are not open yet. Email your video to us instead." },
  { status: 503 },
);

/** Starts an upload: checks the form and hands back one signed address for each part of the video. */
export async function POST(request: Request) {
  if (!videoUploadsReady()) return NOT_READY.clone();
  const parsed = startUploadSchema.safeParse(await readJson(request));
  if (!parsed.success) {
    return Response.json({ error: "Check your name, email address and video, then send it again." }, { status: 400 });
  }
  // A script that fills the unseen field gets nowhere to upload to.
  if (parsed.data.website) return Response.json({ error: "Unable to send. Try again in a moment." }, { status: 400 });

  try {
    await assertHuman(parsed.data.captchaToken, request.headers.get("x-forwarded-for")?.split(",")[0] ?? null);
    return Response.json(await startSubmission(parsed.data), { status: 201 });
  } catch (cause) {
    return failureResponse(cause);
  }
}

/** Finishes an upload once every part is in, then lets the organization know. */
export async function PUT(request: Request) {
  if (!videoUploadsReady()) return NOT_READY.clone();
  const parsed = finishUploadSchema.safeParse(await readJson(request));
  if (!parsed.success) return Response.json({ error: "Part of the video did not arrive. Send it again." }, { status: 400 });

  try {
    await finishSubmission(parsed.data.token, parsed.data.etags);
    return Response.json({ ok: true });
  } catch (cause) {
    return failureResponse(cause);
  }
}
