"use client";

import { WarningCircleIcon, XIcon } from "@phosphor-icons/react";
import { SignInForm } from "@/components/landing/SignInForm";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { SITE } from "@/lib/content";
import { useEscapeKey } from "@/lib/useEscapeKey";
import { JoinPerks } from "@/components/map/JoinPerks";

/** Signing in from the map itself, so nobody has to leave it to join. */
type Props = { returnTo: string | null; linkFailed?: boolean; onClose: () => void };

export function SignInPanel({ returnTo, linkFailed = false, onClose }: Props) {
  useEscapeKey(true, onClose);

  return (
    <Panel label="Sign in">
      <div className="mb-2 flex items-start justify-between gap-3">
        <h2 className="text-xl font-semibold text-text-primary">Put yourself on the map</h2>
        <Button variant="icon" onClick={onClose} aria-label="Close" className="-mt-1 -mr-2 shrink-0">
          <XIcon size={18} aria-hidden />
        </Button>
      </div>
      {linkFailed ? (
        <p role="alert" className="mt-3 mb-4 flex gap-2 rounded-control bg-bg-sunken px-3 py-2 text-sm leading-snug text-clay-700">
          <WarningCircleIcon size={18} className="mt-px shrink-0" aria-hidden />
          That sign-in link was already used or has run out. Send yourself a new one, then type the code from the email.
        </p>
      ) : (
        <JoinPerks layout="columns" className="mt-3 mb-5 rounded-control bg-bg-page px-2 py-3" />
      )}
      <SignInForm returnTo={returnTo} />
      <p className="mt-4 border-t border-separator pt-3 text-sm leading-relaxed text-text-secondary">
        {SITE.privacy}
      </p>
    </Panel>
  );
}
