"use client";

import { MapPinIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";
import { JoinPerks } from "./JoinPerks";
import { MapDock } from "./MapDock";

/** The map's invitation to somebody signed out: what joining gives, and the one way in. */
export function JoinInvite({ onJoin }: { onJoin: () => void }) {
  return (
    <MapDock label="Join the map">
      <div className="flex flex-col gap-3 p-1 @2xl:flex-row @2xl:items-center @2xl:gap-6 @2xl:pl-4">
        <JoinPerks />
        <Button variant="brand" onClick={onJoin} className="w-full @2xl:w-auto">
          <MapPinIcon size={18} weight="fill" aria-hidden />
          Put yourself on the map
        </Button>
      </div>
    </MapDock>
  );
}
