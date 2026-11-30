import { createHmac, timingSafeEqual } from "node:crypto";
import { storageSecret } from "./storage";

/**
 * Small signed notes this server hands out and later accepts back: one that
 * lets a browser finish the upload it started, and one that opens a video for
 * whoever holds the link in the notification email. Both are signed with a key
 * derived from the storage secret, so nobody can forge or alter them.
 */
function sign(purpose: string, body: string): string {
  return createHmac("sha256", `${purpose}:${storageSecret()}`).update(body).digest("base64url");
}

function sameSignature(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function seal<T>(purpose: string, value: T): string {
  const body = Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${body}.${sign(purpose, body)}`;
}

/** The value inside a sealed note, or null when it was altered or not made here. */
export function unseal<T>(purpose: string, note: string): T | null {
  const [body, signature] = note.split(".");
  if (!body || !signature || !sameSignature(signature, sign(purpose, body))) return null;
  try {
    return JSON.parse(Buffer.from(body, "base64url").toString()) as T;
  } catch {
    return null;
  }
}

/** The signature in a "watch this video" link: it names one submission and never expires. */
export function watchSignature(id: string): string {
  return sign("watch", id);
}

export function isWatchSignature(id: string, signature: string): boolean {
  return sameSignature(signature, watchSignature(id));
}
