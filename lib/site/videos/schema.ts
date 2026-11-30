import { z } from "zod";

/** The largest video accepted. A 60-second phone video in 4K is well under this. */
export const MAX_VIDEO_BYTES = 500 * 1024 * 1024;

/**
 * Each part of an upload. R2 wants every part but the last to be the same
 * size and at least 5 MiB, and a phone on a weak connection retries a 16 MiB
 * part far sooner than a whole video.
 */
export const PART_BYTES = 16 * 1024 * 1024;

/** File types a phone or camera saves a video as. Some browsers report no type, so the name is checked too. */
const VIDEO_EXTENSIONS = /\.(mp4|m4v|mov|webm|3gp|3g2|avi|mkv|hevc)$/i;

export function looksLikeVideo(name: string, type: string): boolean {
  return type.startsWith("video/") || VIDEO_EXTENSIONS.test(name);
}

const name = z.string().trim().min(1).max(80);

export const startUploadSchema = z
  .object({
    firstName: name,
    lastName: name,
    email: z.string().trim().toLowerCase().email().max(254),
    handle: z.string().trim().max(80).optional(),
    consent: z.literal(true),
    file: z.object({
      name: z.string().trim().min(1).max(200),
      type: z.string().max(100),
      size: z.number().int().min(1).max(MAX_VIDEO_BYTES),
    }),
    captchaToken: z.string().max(4096).nullable().optional(),
    /** A field no person can see. Anything in it means a script filled the form. */
    website: z.string().max(200).optional(),
  })
  .refine((upload) => looksLikeVideo(upload.file.name, upload.file.type));

export type StartUpload = z.infer<typeof startUploadSchema>;

export const finishUploadSchema = z.object({
  token: z.string().min(1).max(8192),
  etags: z.array(z.string().min(1).max(200)).min(1).max(Math.ceil(MAX_VIDEO_BYTES / PART_BYTES)),
});

export function partCount(size: number): number {
  return Math.ceil(size / PART_BYTES);
}
