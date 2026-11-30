"use client";

import { useEffect, useState } from "react";
import { CheckIcon, CopySimpleIcon } from "@phosphor-icons/react";
import { CONTACT_EMAIL } from "@/lib/site/links";

const SHOWN_MS = 2200;

type Props = {
  /** `frame` on the navy, `paper` on a sheet. */
  tone?: "frame" | "paper";
  subject?: string;
  className?: string;
};

const TONES = {
  frame: { address: "text-frame-text hover:text-glow", open: "text-frame-text-muted hover:text-frame-text", done: "text-glow" },
  paper: { address: "text-text-primary hover:text-accent-text", open: "text-text-secondary hover:text-text-primary", done: "text-person-text" },
};

/** Copies the address, falling back to selecting it when the clipboard is not allowed. */
async function copyAddress(button: HTMLButtonElement): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(CONTACT_EMAIL);
    return true;
  } catch {
    const range = document.createRange();
    range.selectNodeContents(button);
    window.getSelection()?.removeAllRanges();
    window.getSelection()?.addRange(range);
    return false;
  }
}

/**
 * The organization's address as a control that copies it, because an email
 * link does nothing on a device with no mail app set up. A smaller link beside
 * it still opens the mail app for anyone who has one.
 */
export function CopyEmail({ tone = "frame", subject, className = "" }: Props) {
  const [copied, setCopied] = useState(false);
  const colors = TONES[tone];
  const mailto = `mailto:${CONTACT_EMAIL}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), SHOWN_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-3 gap-y-1 ${className}`}>
      <button
        type="button"
        aria-label={`Copy ${CONTACT_EMAIL}`}
        onClick={async (event) => setCopied(await copyAddress(event.currentTarget))}
        className={`text-link inline-flex min-h-8 cursor-copy items-center gap-1.5 font-medium transition-colors duration-150 ${colors.address}`}
      >
        {CONTACT_EMAIL}
        {copied ? (
          <CheckIcon size={16} weight="bold" className={colors.done} aria-hidden />
        ) : (
          <CopySimpleIcon size={16} weight="bold" aria-hidden />
        )}
      </button>
      <span role="status" className={`text-sm font-medium ${colors.done}`}>
        {copied ? "Copied" : ""}
      </span>
      {copied ? null : (
        <a
          href={mailto}
          className={`inline-flex min-h-8 items-center text-sm underline-offset-4 transition-colors duration-150 hover:underline ${colors.open}`}
        >
          Open in email app
        </a>
      )}
    </span>
  );
}
