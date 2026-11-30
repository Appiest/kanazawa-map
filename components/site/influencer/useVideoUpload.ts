"use client";

import { useRef, useState } from "react";
import { jsonBody } from "@/lib/http/client";

export type UploadState =
  | { status: "idle" }
  | { status: "uploading"; sent: number; total: number }
  | { status: "sent" }
  | { status: "failed"; message: string };

type Started = { ticket: string; partBytes: number; parts: string[] };

const OFFLINE = "Unable to send. Check your connection and try again.";
const ATTEMPTS_PER_PART = 4;

async function readError(response: Response | null, fallback: string): Promise<string> {
  if (!response) return OFFLINE;
  const body = (await response.json().catch(() => null)) as { error?: string } | null;
  return body?.error ?? fallback;
}

/** One part, sent with XMLHttpRequest because fetch cannot report upload progress. Resolves with the part's ETag. */
function sendPart(url: string, blob: Blob, onProgress: (loaded: number) => void, signal: AbortSignal): Promise<string> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("PUT", url);
    request.upload.onprogress = (event) => onProgress(event.loaded);
    request.onload = () => {
      const etag = request.getResponseHeader("ETag");
      if (request.status >= 200 && request.status < 300 && etag) resolve(etag);
      else reject(new Error(`part refused: ${request.status}`));
    };
    request.onerror = () => reject(new Error("part failed"));
    signal.addEventListener("abort", () => request.abort());
    request.send(blob);
  });
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A part that fails is tried again, a little later each time, before the upload gives up. */
async function sendWithRetries(url: string, blob: Blob, onProgress: (loaded: number) => void, signal: AbortSignal) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await sendPart(url, blob, onProgress, signal);
    } catch (cause) {
      if (attempt >= ATTEMPTS_PER_PART || signal.aborted) throw cause;
      onProgress(0);
      await pause(attempt * 1500);
    }
  }
}

async function sendAllParts(file: File, started: Started, report: (sent: number) => void, signal: AbortSignal) {
  const done = new Array<number>(started.parts.length).fill(0);
  const etags: string[] = [];
  for (const [index, url] of started.parts.entries()) {
    const blob = file.slice(index * started.partBytes, (index + 1) * started.partBytes);
    etags.push(
      await sendWithRetries(url, blob, (loaded) => {
        done[index] = loaded;
        report(done.reduce((sum, value) => sum + value, 0));
      }, signal),
    );
    done[index] = blob.size;
  }
  return etags;
}

/**
 * Sends a video in three steps: ask this site for signed addresses, put each
 * part straight into storage, then tell this site every part is in.
 */
export function useVideoUpload() {
  const [state, setState] = useState<UploadState>({ status: "idle" });
  const controller = useRef<AbortController | null>(null);

  const send = async (file: File, form: Record<string, unknown>) => {
    controller.current = new AbortController();
    setState({ status: "uploading", sent: 0, total: file.size });
    const fileFacts = { name: file.name, type: file.type, size: file.size };
    const start = await fetch("/api/videos", jsonBody({ ...form, file: fileFacts }, { method: "POST" })).catch(() => null);
    if (!start?.ok) return setState({ status: "failed", message: await readError(start, "Unable to send. Try again in a moment.") });

    const started = (await start.json()) as Started;
    try {
      const report = (sent: number) => setState({ status: "uploading", sent, total: file.size });
      const etags = await sendAllParts(file, started, report, controller.current.signal);
      const finish = await fetch("/api/videos", jsonBody({ token: started.ticket, etags }, { method: "PUT" })).catch(() => null);
      if (!finish?.ok) return setState({ status: "failed", message: await readError(finish, OFFLINE) });
      setState({ status: "sent" });
    } catch {
      setState({ status: "failed", message: "The upload stopped. Check your connection, then send it again." });
    }
  };

  return { state, send };
}
