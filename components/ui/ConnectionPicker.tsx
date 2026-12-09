"use client";

import { AnimatePresence, motion } from "motion/react";
import { CONNECTIONS, GENERATIONS, toggleConnection, type ConnectionId } from "@/lib/connections";
import { TagPicker } from "./TagPicker";

type Props = {
  legend: string;
  selected: readonly ConnectionId[];
  onChange: (next: ConnectionId[]) => void;
};

const GENERATION_TERMS = GENERATIONS.map((generation) => ({
  id: generation.id,
  label: generation.label,
  detail: `${generation.ordinal} generation`,
}));

/**
 * The four ways to be connected to Japan. Picking "ancestors from Japan" opens
 * the generations under it, set in from the left on a line that hangs from
 * that choice, so they read as part of it.
 */
export function ConnectionPicker({ legend, selected, onChange }: Props) {
  const toggle = (id: ConnectionId) => onChange(toggleConnection(selected, id));
  const showGenerations = selected.includes("ancestry");

  return (
    <div>
      <TagPicker legend={legend} options={CONNECTIONS} selected={selected} onToggle={toggle} />
      <AnimatePresence initial={false}>
        {showGenerations ? (
          <motion.div
            key="generations"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-3 ml-3 border-l-2 border-paper-300 pl-4">
              <TagPicker legend="Which generation? Pick any that fit." options={GENERATION_TERMS} selected={selected} onToggle={toggle} />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
