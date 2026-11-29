"use client";

import type { CSSProperties } from "react";
import { TagMark } from "@/components/site/TagMark";
import { useEnterView } from "@/components/site/useEnterView";
import { JOIN_IN } from "@/lib/site/home";

/** How tall each stake stands on a wide screen, so the tags sit at uneven heights the way planted ones do. */
const STAKE_REM = [4.5, 7.5, 3, 6, 4];

/** Where each stake meets the ground, as a share of the row's width: the middle of five equal columns. */
const STAKE_AT = [100, 300, 500, 700, 900];

type Reason = (typeof JOIN_IN)[number];

function PlantedTag({ reason, index }: { reason: Reason; index: number }) {
  const style = { "--stake": `${STAKE_REM[index]}rem`, "--order": index } as CSSProperties;
  return (
    <li className="planted flex items-start gap-3 md:flex-col md:items-center md:gap-0" style={style}>
      <TagMark height={26} className="mt-0.5 text-accent-on-frame md:hidden" />
      <div className="relative md:w-full md:rounded-tag md:bg-bg-surface md:px-4 md:pt-7 md:pb-4 md:text-center md:text-frame md:shadow-lg">
        <span className="absolute top-2.5 left-1/2 hidden size-2 -translate-x-1/2 rounded-full bg-frame md:block" aria-hidden />
        <strong className="type-subheading block">{reason.verb}</strong>
        <span className="mt-0.5 block text-base text-frame-text-muted md:text-text-secondary">{reason.rest}</span>
      </div>
      <span className="hidden h-(--stake) w-0.5 bg-accent md:block" aria-hidden />
    </li>
  );
}

/** One root from the foot of a stake down to the point where all five meet. */
function rootPath(from: number): string {
  return `M${from} 0 C${from} 46 500 34 500 96`;
}

/**
 * Under the ground line the five stakes share one root system. It is the name
 * of the organization drawn out: separate people, joined below the surface.
 */
function Roots() {
  return (
    <div className="roots relative hidden text-accent md:block" aria-hidden>
      <svg viewBox="0 0 1000 96" preserveAspectRatio="none" className="h-28 w-full">
        {STAKE_AT.map((from) => (
          <path key={from} d={rootPath(from)} fill="none" stroke="currentColor" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      <span className="absolute -bottom-1 left-1/2 size-2.5 -translate-x-1/2 rounded-full bg-glow" />
    </div>
  );
}

export function JoinIn() {
  const ref = useEnterView<HTMLDivElement>();

  return (
    <section className="site-section">
      <div className="site-container">
        <h2 className="type-title">Come join us in</h2>
        <div ref={ref} className="rooted mt-10 md:mt-14">
          <ul className="grid gap-5 md:grid-cols-5 md:items-end md:gap-4 md:border-b md:border-accent lg:gap-6">
            {JOIN_IN.map((reason, index) => (
              <PlantedTag key={reason.verb} reason={reason} index={index} />
            ))}
          </ul>
          <Roots />
        </div>
      </div>
    </section>
  );
}
