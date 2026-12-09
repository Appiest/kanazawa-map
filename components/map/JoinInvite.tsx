"use client";

import { MapPinIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";
import { JoinPerks } from "./JoinPerks";
import { MapDock } from "./MapDock";
import { ShareButton } from "./ShareButton";

/** The map's invitation to somebody signed out: what joining gives, the one way in, and a link to pass on. */
export function JoinInvite({ onJoin }: { onJoin: () => void }) {
  return (
    <MapDock label="Join the map">
      <div className="flex flex-col gap-3 p-1 @2xl:flex-row @2xl:items-center @2xl:gap-6 @2xl:pl-4">
        <JoinPerks />
        <div className="flex flex-col-reverse gap-1 @2xl:flex-row @2xl:items-center @2xl:gap-2">
          <ShareButton className="h-11 w-full px-4 text-base @2xl:w-auto" />
          <Button variant="brand" onClick={onJoin} className="w-full @2xl:w-auto">
            <MapPinIcon size={18} weight="fill" aria-hidden />
            Put yourself on the map
          </Button>
        </div>
      </div>
    </MapDock>
  );
}
