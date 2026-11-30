"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { PANEL_MOTION } from "@/components/ui/Panel";

/**
 * The one place on the map where actions live: a sheet of paper centred on
 * the bottom edge, on the same axis as the legend below the map. It steps
 * aside while a panel or a pin card is open, so only one thing ever asks for
 * attention.
 */
export function MapDock({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div className="@container pointer-events-none absolute inset-x-3 bottom-3 z-10 flex justify-center sm:bottom-6">
      <motion.div
        {...PANEL_MOTION}
        role="group"
        aria-label={label}
        data-touch-target
        className="pointer-events-auto w-full max-w-max rounded-sheet bg-bg-surface p-2 shadow-xl"
      >
        {children}
      </motion.div>
    </div>
  );
}
