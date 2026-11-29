"use client";

import type { CSSProperties } from "react";
import { TagMark } from "@/components/site/TagMark";
import { useEnterView } from "@/components/site/useEnterView";
import { JOIN_IN } from "@/lib/site/home";

/** How tall each stake stands, so the tags sit at uneven heights the way planted ones do. */
const STAKE_REM = [4.5, 7.5, 3, 6, 4];

type Reason = (typeof JOIN_IN)[number];

/**
 * In a narrow column this is a line in a list, marked with a tag. Once the
 * column is wide enough for five tags to stand side by side with their words
 * inside them, it becomes a paper tag on a stake.
 */
function PlantedTag({ reason, index }: { reason: Reason; index: number }) {
  const style = { "--stake": `${STAKE_REM[index]}rem`, "--order": index } as CSSProperties;
  return (
    <li className="planted flex items-start gap-3 @5xl:flex-col @5xl:items-center @5xl:gap-0 @5xl:px-2" style={style}>
      <TagMark height={28} className="mt-0.5 text-accent-on-frame @5xl:hidden" />
      <div className="relative @5xl:w-full @5xl:rounded-tag @5xl:bg-bg-surface @5xl:px-3 @5xl:pt-8 @5xl:pb-5 @5xl:text-center @5xl:shadow-lg">
        <span className="absolute top-3 left-1/2 hidden size-2.5 -translate-x-1/2 rounded-full bg-frame @5xl:block" aria-hidden />
        <strong className="type-subheading block text-frame-text @5xl:text-frame">{reason.verb}</strong>
        <span className="mt-1 block text-base text-frame-text-muted @5xl:text-text-secondary">{reason.rest}</span>
      </div>
      <span className="thread hidden h-(--stake) text-accent @5xl:block" aria-hidden />
    </li>
  );
}

const BUS_Y = 44;
const NODE_Y = 124;

/**
 * The five stakes run into one line, and that line carries on down to the
 * question the next section asks. Positions are shares of the width, so each
 * upright meets the middle of its stake at every size.
 */
function Nexus() {
  return (
    <svg className="nexus hidden w-full text-accent @5xl:block" height={NODE_Y + 12} aria-hidden>
      <rect className="drawn" x="10%" y={-80} width="80%" height={80 + BUS_Y} rx={26} />
      {["30%", "50%", "70%"].map((x) => (
        <line key={x} className="drawn" x1={x} x2={x} y1={0} y2={BUS_Y} />
      ))}
      <line className="drawn" x1="50%" x2="50%" y1={BUS_Y} y2={NODE_Y} />
      <circle cx="50%" cy={NODE_Y} r={8} className="fill-glow" />
    </svg>
  );
}

export function JoinIn() {
  const ref = useEnterView<HTMLDivElement>();

  return (
    <section className="site-section pb-0">
      <div className="site-container">
        <div className="@container">
          <h2 className="type-title">Come join us in</h2>
          <div ref={ref} className="rooted mt-10 pb-(--section-pad) @5xl:mt-14 @5xl:pb-0">
            <ul className="grid gap-x-10 gap-y-6 @2xl:grid-cols-2 @5xl:grid-cols-5 @5xl:items-end @5xl:gap-0">
              {JOIN_IN.map((reason, index) => (
                <PlantedTag key={reason.verb} reason={reason} index={index} />
              ))}
            </ul>
            <Nexus />
          </div>
        </div>
      </div>
    </section>
  );
}
