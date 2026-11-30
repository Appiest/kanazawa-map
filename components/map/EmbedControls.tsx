"use client";

import { useState } from "react";
import { MapPinIcon } from "@phosphor-icons/react";
import { SignInPanel } from "@/components/auth/SignInPanel";
import { ButtonLink } from "@/components/ui/Button";
import { fullMapUrl } from "@/lib/embed/fullMapLink";
import { JoinInvite } from "./JoinInvite";
import { MapDock } from "./MapDock";

type Props = {
  signedIn: boolean;
  onMap: boolean | null;
  /** Set straight into a page of the website, so signing in can happen right here. */
  inPage: boolean;
  /** A pin card is showing, so the dock stands aside. */
  cardOpen: boolean;
  onOpenPanel: () => void;
};

/** Leaves an iframe for the full map. Read at the moment of use, so the address is current. */
function goToFullMap(signIn: boolean) {
  const url = fullMapUrl(signIn);
  try {
    window.top!.location.assign(url);
  } catch {
    window.location.assign(url);
  }
}

/** Signed out. In a page of the website the sign-in panel opens on the map itself; in an iframe it opens on the full map. */
function SignedOut({ inPage, onOpenPanel }: Pick<Props, "inPage" | "onOpenPanel">) {
  const [signingIn, setSigningIn] = useState(false);
  if (signingIn) return <SignInPanel returnTo={null} onClose={() => setSigningIn(false)} />;
  return (
    <JoinInvite
      onJoin={() => {
        if (!inPage) return goToFullMap(true);
        onOpenPanel();
        setSigningIn(true);
      }}
    />
  );
}

/** Signed in without a tag yet: placing one happens on the full map, which has room for the steps. */
function PlaceYourTag() {
  return (
    <MapDock label="Your actions">
      <ButtonLink
        href={fullMapUrl(false)}
        target="_top"
        variant="brand"
        onClick={(event) => {
          event.preventDefault();
          goToFullMap(false);
        }}
      >
        <MapPinIcon size={18} weight="fill" aria-hidden />
        Place your tag
      </ButtonLink>
    </MapDock>
  );
}

/** The embedded map's actions, centred in the same dock as the full map's. */
export function EmbedControls({ signedIn, onMap, inPage, cardOpen, onOpenPanel }: Props) {
  if (!signedIn) return cardOpen ? null : <SignedOut inPage={inPage} onOpenPanel={onOpenPanel} />;
  if (onMap !== false || cardOpen) return null;
  return <PlaceYourTag />;
}
