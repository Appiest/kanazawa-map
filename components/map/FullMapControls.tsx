"use client";

import { useCallback, useState } from "react";
import type { Map as MapLibreMap } from "maplibre-gl";
import { CalendarPlusIcon, MapPinIcon } from "@phosphor-icons/react";
import { SignInPanel } from "@/components/auth/SignInPanel";
import { AddPinFlow } from "@/components/add/AddPinFlow";
import { GatheringFlow } from "@/components/gatherings/GatheringFlow";
import { MyPin } from "@/components/mine/MyPin";
import { Button } from "@/components/ui/Button";
import type { NewGathering } from "@/lib/gatherings/repository";
import type { useMyPin } from "@/lib/pins/useMyPin";
import { JoinInvite } from "./JoinInvite";
import { MapDock } from "./MapDock";
import { ShareButton } from "./ShareButton";
import { usePlaceOnArrival } from "./usePlaceOnArrival";
import type { SignInControl } from "./useSignIn";

type Props = {
  map: MapLibreMap | null;
  signedIn: boolean;
  mine: ReturnType<typeof useMyPin>;
  managing: boolean;
  setManaging: (managing: boolean) => void;
  onChanged: () => void;
  onPostGathering: (gathering: NewGathering) => Promise<void>;
  onOpenPanel: () => void;
  /** A pin card is showing, so the dock stands aside. */
  cardOpen: boolean;
  signIn: SignInControl;
};

type Flow = "none" | "add" | "gathering";

function SignedOut({ signIn, onOpenPanel, cardOpen }: Pick<Props, "signIn" | "onOpenPanel" | "cardOpen">) {
  if (signIn.isOpen) return <SignInPanel returnTo={signIn.returnTo} linkFailed={signIn.linkFailed} onClose={signIn.close} />;
  if (cardOpen) return null;
  return (
    <JoinInvite
      onJoin={() => {
        onOpenPanel();
        signIn.open();
      }}
    />
  );
}

type DockProps = { hasPin: boolean; onPin: () => void; onGathering: () => void };

/** Signed in: your own tag first, then an event, then a link to pass on. */
function SignedInDock({ hasPin, onPin, onGathering }: DockProps) {
  return (
    <MapDock label="Your actions">
      <div className="flex flex-wrap items-center justify-center gap-1">
        <Button variant="brand" onClick={onPin}>
          <MapPinIcon size={18} weight="fill" aria-hidden />
          {hasPin ? "Your pin" : "Place your tag"}
        </Button>
        <Button variant="quiet" onClick={onGathering} className="h-11 px-4 text-base">
          <CalendarPlusIcon size={18} aria-hidden />
          Post an event
        </Button>
        <ShareButton className="h-11 px-4 text-base" />
      </div>
    </MapDock>
  );
}

/** Nothing open and the pin known: the only time the dock shows. */
function isResting(now: { flow: Flow; managing: boolean; cardOpen: boolean; status: string }): boolean {
  return now.flow === "none" && !now.managing && !now.cardOpen && now.status !== "unknown";
}

/** Everything a signed-in person can do on the full map, opened from the dock one at a time. */
function SignedIn(props: Props) {
  const { map, mine, managing, setManaging, onChanged, onOpenPanel, cardOpen } = props;
  const [flow, setFlow] = useState<Flow>("none");
  const status = mine.state.status;
  const closeFlow = useCallback(() => setFlow("none"), []);
  const startPlacing = useCallback(() => {
    onOpenPanel();
    setFlow("add");
  }, [onOpenPanel]);
  const afterPlanting = useCallback(() => {
    onChanged();
    mine.reload();
  }, [onChanged, mine]);

  usePlaceOnArrival(status === "none", startPlacing);

  const resting = isResting({ flow, managing, cardOpen, status });
  const openPin = () => {
    if (status !== "mine") return startPlacing();
    onOpenPanel();
    setManaging(true);
  };

  return (
    <>
      {resting ? (
        <SignedInDock
          hasPin={status === "mine"}
          onPin={openPin}
          onGathering={() => {
            onOpenPanel();
            setFlow("gathering");
          }}
        />
      ) : null}
      {flow === "add" ? <AddPinFlow map={map} onPlanted={afterPlanting} onClose={closeFlow} /> : null}
      {managing && mine.state.status === "mine" ? (
        <MyPin pin={mine.state.pin} map={map} controls={mine} onClose={() => setManaging(false)} />
      ) : null}
      {flow === "gathering" ? <GatheringFlow map={map} onPost={props.onPostGathering} onClose={closeFlow} /> : null}
    </>
  );
}

/** The full map's actions: an invitation when signed out, your tag and gatherings once in. */
export function FullMapControls(props: Props) {
  if (!props.signedIn) return <SignedOut signIn={props.signIn} onOpenPanel={props.onOpenPanel} cardOpen={props.cardOpen} />;
  return <SignedIn {...props} />;
}
