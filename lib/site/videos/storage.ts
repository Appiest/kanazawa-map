import { AwsClient } from "aws4fetch";

/**
 * The private R2 bucket that holds submitted videos. Browsers upload straight
 * into it with signed part addresses, so a video never passes through this
 * app's servers, which cannot accept a body that large.
 */
type Config = { accountId: string; accessKeyId: string; secretAccessKey: string; bucket: string };

function config(): Config | null {
  const accountId = process.env.VIDEO_R2_ACCOUNT_ID;
  const accessKeyId = process.env.VIDEO_R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.VIDEO_R2_SECRET_ACCESS_KEY;
  const bucket = process.env.VIDEO_R2_BUCKET;
  if (!accountId || !accessKeyId || !secretAccessKey || !bucket) return null;
  return { accountId, accessKeyId, secretAccessKey, bucket };
}

/** Whether the upload form can be offered. Without the bucket the page asks for an email instead. */
export function videoUploadsReady(): boolean {
  return config() !== null;
}

function requireConfig(): Config {
  const found = config();
  if (!found) throw new Error("Video uploads are not set up");
  return found;
}

/** The secret the signing keys are derived from. Never leaves the server. */
export function storageSecret(): string {
  return requireConfig().secretAccessKey;
}

function client(): AwsClient {
  const { accessKeyId, secretAccessKey } = requireConfig();
  return new AwsClient({ accessKeyId, secretAccessKey, service: "s3", region: "auto" });
}

/**
 * The account's R2 address. VIDEO_R2_ENDPOINT replaces it for a bucket kept
 * under a jurisdiction, such as https://<account>.eu.r2.cloudflarestorage.com.
 */
function endpoint(accountId: string): string {
  return (process.env.VIDEO_R2_ENDPOINT ?? `https://${accountId}.r2.cloudflarestorage.com`).replace(/\/+$/, "");
}

function objectUrl(key: string, query: Record<string, string> = {}): string {
  const { accountId, bucket } = requireConfig();
  const url = new URL(`${endpoint(accountId)}/${bucket}/${key}`);
  for (const [name, value] of Object.entries(query)) url.searchParams.set(name, value);
  return url.toString();
}

async function expectOk(response: Response, what: string): Promise<Response> {
  if (response.ok) return response;
  const detail = await response.text().catch(() => "");
  throw new Error(`R2 refused to ${what}: ${response.status} ${detail.slice(0, 200)}`);
}

function readTag(xml: string, tag: string): string {
  const found = xml.match(new RegExp(`<${tag}>([^<]+)</${tag}>`));
  if (!found) throw new Error(`R2 answered without ${tag}`);
  return found[1];
}

export async function startMultipart(key: string, contentType: string): Promise<string> {
  const response = await client().fetch(objectUrl(key, { uploads: "" }), {
    method: "POST",
    headers: { "Content-Type": contentType },
  });
  return readTag(await (await expectOk(response, "start an upload")).text(), "UploadId");
}

/** A signed address the browser can PUT one part to, good for `seconds`. */
export async function signPart(key: string, uploadId: string, part: number, seconds: number): Promise<string> {
  const url = objectUrl(key, { partNumber: String(part), uploadId, "X-Amz-Expires": String(seconds) });
  const signed = await client().sign(url, { method: "PUT", aws: { signQuery: true } });
  return signed.url;
}

const escapeXml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function finishMultipart(key: string, uploadId: string, etags: string[]): Promise<void> {
  const parts = etags
    .map((etag, index) => `<Part><PartNumber>${index + 1}</PartNumber><ETag>${escapeXml(etag)}</ETag></Part>`)
    .join("");
  const response = await client().fetch(objectUrl(key, { uploadId }), {
    method: "POST",
    headers: { "Content-Type": "application/xml" },
    body: `<CompleteMultipartUpload>${parts}</CompleteMultipartUpload>`,
  });
  const body = await (await expectOk(response, "finish an upload")).text();
  if (body.includes("<Error>")) throw new Error(`R2 refused to finish an upload: ${body.slice(0, 200)}`);
}

export async function objectSize(key: string): Promise<number> {
  const response = await expectOk(await client().fetch(objectUrl(key), { method: "HEAD" }), "read a video");
  return Number(response.headers.get("Content-Length") ?? 0);
}

export async function putJson(key: string, value: unknown): Promise<void> {
  const response = await client().fetch(objectUrl(key), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value, null, 2),
  });
  await expectOk(response, "save the submission details");
}

/** A short-lived address to watch or download a video. */
export async function signDownload(key: string, seconds: number, fileName: string): Promise<string> {
  const url = objectUrl(key, {
    "X-Amz-Expires": String(seconds),
    "response-content-disposition": `inline; filename="${fileName.replace(/["\\\r\n]/g, "_")}"`,
  });
  const signed = await client().sign(url, { method: "GET", aws: { signQuery: true } });
  return signed.url;
}
