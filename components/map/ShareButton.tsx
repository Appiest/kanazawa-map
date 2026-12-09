"use client";

import { useEffect, useState } from "react";
import { CheckIcon, ShareFatIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";
import type { Variant } from "@/components/ui/buttonStyles";
import { APP_NAME } from "@/lib/config";
import { SITE } from "@/lib/content";
import { countsPath } from "@/lib/paths";

type Outcome = "idle" | "copied" | "failed";

/** The page that explains the map, on whichever address this visitor is using. */
function shareLink(): string {
  return `${window.location.origin}${countsPath("")}`;
}

function isCancel(cause: unknown): boolean {
  return cause instanceof DOMException && cause.name === "AbortError";
}

/**
 * The phone's own share sheet where there is one, which already offers
 * "Copy". Anywhere else the link goes straight onto the clipboard.
 */
async function share(): Promise<Outcome> {
  const url = shareLink();
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title: APP_NAME, text: SITE.motto, url });
      return "idle";
    } catch (cause) {
      if (isCancel(cause)) return "idle";
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    return "copied";
  } catch {
    return "failed";
  }
}

const LABELS: Record<Outcome, string> = {
  idle: "Share with a friend",
  copied: "Link copied",
  failed: "Could not copy the link",
};

export function ShareButton({ variant = "quiet", className = "" }: { variant?: Variant; className?: string }) {
  const [outcome, setOutcome] = useState<Outcome>("idle");

  useEffect(() => {
    if (outcome === "idle") return;
    const reset = window.setTimeout(() => setOutcome("idle"), 2400);
    return () => window.clearTimeout(reset);
  }, [outcome]);

  return (
    <Button variant={variant} className={className} onClick={() => void share().then(setOutcome)}>
      {outcome === "copied" ? <CheckIcon size={18} weight="bold" aria-hidden /> : <ShareFatIcon size={18} aria-hidden />}
      <span aria-live="polite">{LABELS[outcome]}</span>
    </Button>
  );
}
