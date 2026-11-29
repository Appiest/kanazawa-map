"use client";

import { useState } from "react";
import { jsonBody } from "@/lib/http/client";

export type SignupState =
  | { status: "idle" }
  | { status: "sending" }
  | { status: "sent" }
  | { status: "failed"; message: string };

const OFFLINE = "Unable to send. Check your connection and try again.";
const REFUSED = "Unable to send. Try again in a moment.";

async function failureMessage(response: Response | null): Promise<string> {
  if (!response) return OFFLINE;
  const body = (await response.json().catch(() => null)) as { error?: string } | null;
  return body?.error ?? REFUSED;
}

/** Sends one of the website's forms and reports how it went. */
export function useSignup() {
  const [state, setState] = useState<SignupState>({ status: "idle" });

  const send = async (signup: Record<string, unknown>) => {
    setState({ status: "sending" });
    const response = await fetch("/api/signups", jsonBody(signup, { method: "POST" })).catch(() => null);
    setState(response?.ok ? { status: "sent" } : { status: "failed", message: await failureMessage(response) });
  };

  return { state, send };
}
