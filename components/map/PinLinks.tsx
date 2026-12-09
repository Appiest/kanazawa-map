"use client";

import { InstagramLogoIcon, LinkSimpleIcon } from "@phosphor-icons/react";
import type { HandlesState } from "@/lib/contact/usePinHandles";
import type { ContactHandles } from "@/lib/pins/types";
import { safeUrl } from "@/lib/safeUrl";

const ROW = "flex items-center gap-2 text-sm text-text-body";
const LINK = "underline decoration-paper-400 underline-offset-2 hover:decoration-paper-700";

function handlesToShow(state: HandlesState): ContactHandles | null {
  if (state.status !== "ready" || !state.handles) return null;
  const { instagram, website } = state.handles;
  return instagram || website ? state.handles : null;
}

/** The Instagram and website somebody chose to share. An email address is never part of it. */
export function PinLinks({ state }: { state: HandlesState }) {
  const handles = handlesToShow(state);
  if (!handles) return null;
  const website = safeUrl(handles.website);

  return (
    <div className="mt-3 space-y-2 border-t border-separator pt-3">
      {handles.instagram ? (
        <p className={ROW}>
          <InstagramLogoIcon size={16} aria-hidden className="shrink-0 text-text-secondary" />
          <a href={`https://instagram.com/${handles.instagram}`} target="_blank" rel="noreferrer" className={LINK}>
            {`@${handles.instagram}`}
          </a>
        </p>
      ) : null}
      {website ? (
        <p className={ROW}>
          <LinkSimpleIcon size={16} aria-hidden className="shrink-0 text-text-secondary" />
          <a href={website} target="_blank" rel="noreferrer nofollow" className={LINK}>
            {website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
          </a>
        </p>
      ) : null}
    </div>
  );
}
