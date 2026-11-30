"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import type { Map as MapLibreMap } from "maplibre-gl";
import { Panel } from "@/components/ui/Panel";
import { useEscapeKey } from "@/lib/useEscapeKey";
import { PlacementGhost } from "./PlacementGhost";
import { ConnectionStep, DescribeStep, DoneStep, InterestsStep, PlacementStep } from "./steps";
import { useAddPin, type AddPinFlowState, type Step } from "./useAddPin";

type OpenStep = Exclude<Step, "closed">;

const LABELS: Record<OpenStep, string> = {
  placing: "Choose where your tag goes",
  connecting: "How you are connected to Japan",
  describing: "Describe yourself",
  interests: "What you are into",
  done: "You are on the map",
};

/** One entry per step, so adding a step never adds a branch to the component. */
function stepViews(flow: AddPinFlowState, close: () => void): Record<OpenStep, ReactNode> {
  return {
    placing: (
      <PlacementStep
        onLocate={flow.locate}
        onConfirm={flow.confirmPlacement}
        onCancel={close}
        locating={flow.busy}
      />
    ),
    connecting: (
      <ConnectionStep
        selected={flow.details.connections}
        onToggle={flow.toggleConnection}
        onBack={() => flow.goTo("placing")}
        onNext={() => flow.goTo("describing")}
      />
    ),
    describing: (
      <DescribeStep
        displayName={flow.details.displayName}
        neighborhood={flow.details.neighborhood}
        precision={flow.details.precision}
        surroundings={flow.surroundings}
        onChange={flow.patchDetails}
        onChoosePrecision={flow.choosePrecision}
        onBack={() => flow.goTo("connecting")}
        onSubmit={() => flow.goTo("interests")}
        saving={flow.busy}
        error={flow.error}
      />
    ),
    interests: (
      <InterestsStep
        selected={flow.details.interests}
        note={flow.details.note}
        onToggle={flow.toggleInterest}
        onNoteChange={(value) => flow.patchDetails({ note: value })}
        onBack={() => flow.goTo("describing")}
        onSubmit={flow.submit}
        saving={flow.busy}
        error={flow.error}
      />
    ),
    done: <DoneStep name={flow.details.displayName} onClose={close} />,
  };
}

type Props = { map: MapLibreMap | null; onPlanted: () => void; onClose: () => void };

/** Adding yourself, step by step. Mounted by the map's dock when somebody starts; it reports back when it closes. */
export function AddPinFlow({ map, onPlanted, onClose }: Props) {
  const flow = useAddPin(map, onPlanted, "placing");
  const close = () => {
    flow.close();
    onClose();
  };
  useEscapeKey(flow.step !== "closed", close);

  if (flow.step === "closed") return null;

  return (
    <>
      {flow.step === "placing" ? <PlacementGhost /> : null}
      <Panel label={LABELS[flow.step]} focusKey={flow.step}>
        {/* Keyed so each step fades in on mount. No exit animation, because a
            step must never wait on one finishing to become visible. */}
        <motion.div
          key={flow.step}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.12 }}
        >
          {stepViews(flow, close)[flow.step]}
        </motion.div>
      </Panel>
    </>
  );
}
