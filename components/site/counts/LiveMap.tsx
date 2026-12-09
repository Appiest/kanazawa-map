"use client";

import dynamic from "next/dynamic";
import { MarkerGlyph } from "@/components/ui/MarkerGlyph";
import { SakuraBranch } from "@/components/ui/Sakura";
import { useNearViewport } from "@/components/site/useNearViewport";
import type { AnchorPlace } from "@/lib/pins/types";

/** Bare paper with one tag on it while the map is on its way. */
function Paper() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-bg-page" role="status" aria-label="Loading the map">
      <MarkerGlyph kind="person" height={44} className="animate-pulse" />
    </div>
  );
}

const InlineMap = dynamic(() => import("./InlineMap"), { ssr: false, loading: Paper });

/**
 * The real Nikkei Counts map inside a page of the website, on a sheet of paper
 * set into the navy. It can be dragged with two fingers or with a modifier
 * key, so scrolling the page past it never gets caught.
 */
export function LiveMap({ anchors, className = "" }: { anchors: AnchorPlace[]; className?: string }) {
  const { ref, near } = useNearViewport<HTMLDivElement>();

  return (
    <div className={`relative ${className}`}>
      <div ref={ref} className="relative isolate h-full overflow-hidden rounded-sheet bg-bg-page text-text-body shadow-2xl">
        {near ? <InlineMap anchors={anchors} /> : <Paper />}
      </div>
      <SakuraBranch className="pointer-events-none absolute -top-10 -right-4 z-10 w-48 sm:-right-8 sm:w-72" />
    </div>
  );
}
