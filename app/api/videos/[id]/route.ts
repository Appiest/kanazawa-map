import { detailsKey, videoKey } from "@/lib/site/videos/submissions";
import { signDownload, videoUploadsReady } from "@/lib/site/videos/storage";
import { isWatchSignature } from "@/lib/site/videos/tickets";

const WATCH_SECONDS = 3600;
const ID = /^[0-9a-f-]{36}$/;

/**
 * The link in a notification email. It carries a signature only this server
 * can make, and opens a short-lived address to the private video. Anyone
 * without the email has nothing to guess.
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const signature = new URL(request.url).searchParams.get("signature") ?? "";
  if (!videoUploadsReady() || !ID.test(id) || !isWatchSignature(id, signature)) {
    return new Response("Not found", { status: 404 });
  }
  const wantsDetails = new URL(request.url).searchParams.get("details") === "1";
  const key = wantsDetails ? detailsKey(id) : videoKey(id);
  const location = await signDownload(key, WATCH_SECONDS, wantsDetails ? "details.json" : `video-${id.slice(0, 8)}`);
  return new Response(null, { status: 302, headers: { Location: location, "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" } });
}
