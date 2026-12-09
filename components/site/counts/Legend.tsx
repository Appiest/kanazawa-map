"use client";

import type { CSSProperties, ReactNode } from "react";
import { useEnterView } from "@/components/site/useEnterView";
import { MarkerPaths } from "@/components/ui/MarkerGlyph";
import { COUNTS_LEGEND, type LegendScene } from "@/lib/site/counts";
import { CLUSTER_COUNT_RISE, MARKERS, type MarkerKind } from "@/styles/markers";
import { hexOf } from "@/styles/palette";

const PLATE = { width: 320, height: 200 };
const LAND = hexOf("land", 50);
const WATER = hexOf("water", 300);
const SHORE = hexOf("water", 600);
const PARK = hexOf("sage", 200);
const ROAD = hexOf("paper", 50);
const ROAD_EDGE = hexOf("land", 300);
const PERSON = hexOf("green", 600);

/** `deep` is a point well inside the water. The stepped shore lines close in on it. */
type Ground = { park: string; water: string; deep: [number, number]; streets: string; avenues: string };
type Planted = { kind: MarkerKind; x: number; y: number; height: number; count?: string };

/** A corner of a made-up city for each thing the map shows, drawn in the map's own colours. */
const SCENES: Record<LegendScene, { ground: Ground; region?: { x: number; y: number; reach: number }; planted: Planted[] }> = {
  pin: {
    ground: {
      park: "M236 0h84v58c-22 10-44 6-60-10s-24-32-24-48z",
      water: "M0 118C34 108 78 132 104 200H0Z",
      deep: [0, 200],
      streets: "M-10 60L330 20M-10 104L330 64M-10 150L330 110M60-10L110 210M240-10L290 210",
      avenues: "M-10 84L330 44M150-10L200 210",
    },
    region: { x: 176, y: 138, reach: 58 },
    planted: [{ kind: "person", x: 176, y: 140, height: 104 }],
  },
  community: {
    ground: {
      park: "M0 140c26-12 58-6 72 14s10 34 4 46H0z",
      water: "M232 0C246 34 284 52 320 56V0Z",
      deep: [320, 0],
      streets: "M-10 40L330 78M-10 148L330 186M70-10L40 210M236-10L206 210",
      avenues: "M-10 92L330 130M150-10L120 210",
    },
    planted: [
      { kind: "person", x: 236, y: 104, height: 58 },
      { kind: "person", x: 56, y: 96, height: 58 },
      { kind: "cluster", x: 132, y: 150, height: 108, count: "12" },
      { kind: "person", x: 262, y: 168, height: 70 },
    ],
  },
  spotlight: {
    ground: {
      park: "M168 60C214 38 280 44 320 66V200H196C168 160 150 104 168 60Z",
      water: "M34 160a25 14 0 1 0 50 0a25 14 0 1 0 -50 0z",
      deep: [59, 160],
      streets: "M-10 30L330 50M-10 164L330 184M60-10L46 210M250-10L236 210",
      avenues: "M-10 96L330 116M140-10L126 210",
    },
    planted: [
      { kind: "place", x: 106, y: 146, height: 112 },
      { kind: "event", x: 226, y: 150, height: 104 },
    ],
  },
};

/** The stepped lines an engraver draws off a shore, each one a little further out and a little fainter. */
function Water({ d, deep: [x, y] }: { d: string; deep: [number, number] }) {
  return (
    <>
      <path d={d} fill={WATER} />
      {[0, 1, 2].map((step) => (
        <path
          key={step}
          d={d}
          fill="none"
          stroke={SHORE}
          strokeWidth={1.2}
          vectorEffect="non-scaling-stroke"
          opacity={0.55 - step * 0.17}
          transform={`translate(${x} ${y}) scale(${1 - step * 0.09}) translate(${-x} ${-y})`}
        />
      ))}
    </>
  );
}

function GroundPlan({ ground }: { ground: Ground }) {
  return (
    <>
      <rect width={PLATE.width} height={PLATE.height} fill={LAND} />
      <path d={ground.park} fill={PARK} />
      <g fill="none" strokeLinecap="round">
        <path d={ground.streets} stroke={ROAD_EDGE} strokeWidth={4.4} />
        <path d={ground.avenues} stroke={ROAD_EDGE} strokeWidth={6.4} />
        <path d={ground.streets} stroke={ROAD} strokeWidth={2.8} />
        <path d={ground.avenues} stroke={ROAD} strokeWidth={4.6} />
      </g>
      <Water d={ground.water} deep={ground.deep} />
    </>
  );
}

/** The city or region a tag stands for. A person is never placed more exactly than this. */
function Region({ x, y, reach }: { x: number; y: number; reach: number }) {
  return (
    <>
      <ellipse cx={x} cy={y} rx={reach} ry={reach * 0.62} fill={PERSON} opacity={0.14} />
      <ellipse cx={x} cy={y} rx={reach} ry={reach * 0.62} fill="none" stroke={PERSON} strokeWidth={1.6} strokeDasharray="1 6" strokeLinecap="round" opacity={0.7} />
    </>
  );
}

function Count({ scale, children }: { scale: number; children: ReactNode }) {
  const shape = MARKERS.cluster;
  return (
    <text
      x={shape.width / 2}
      y={shape.height - CLUSTER_COUNT_RISE}
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={13 * Math.max(1, 1.9 / scale)}
      fontWeight={500}
      fill={hexOf("paper", 50)}
      className="font-sans"
    >
      {children}
    </text>
  );
}

/** One marker standing with its foot on a point of the plate. */
function PlantedMarker({ kind, x, y, height, count, order }: Planted & { order: number }) {
  const shape = MARKERS[kind];
  const scale = height / shape.height;
  return (
    <g transform={`translate(${x - (shape.width * scale) / 2} ${y - height}) scale(${scale})`}>
      <g className="planted" style={{ "--order": order } as CSSProperties}>
        <MarkerPaths parts={shape.parts} />
        {count ? <Count scale={scale}>{count}</Count> : null}
      </g>
    </g>
  );
}

function Plate({ scene, firstOrder }: { scene: LegendScene; firstOrder: number }) {
  const { ground, region, planted } = SCENES[scene];
  return (
    <div className="legend-plate relative overflow-hidden rounded-lg">
      <svg viewBox={`0 0 ${PLATE.width} ${PLATE.height}`} className="block h-auto w-full" aria-hidden>
        <GroundPlan ground={ground} />
        {region ? <Region {...region} /> : null}
        {planted.map((marker, index) => (
          <PlantedMarker key={`${marker.kind}-${marker.x}`} {...marker} order={firstOrder + index} />
        ))}
      </svg>
      <div className="map-paper" aria-hidden />
    </div>
  );
}

/**
 * What each mark on the map means, laid out the way a printed map explains
 * itself in a corner: three small plates of the map, each with its marks
 * standing where they would on the real thing.
 */
export function Legend() {
  const ref = useEnterView<HTMLDListElement>();
  return (
    <dl ref={ref} className="rooted grid gap-x-8 gap-y-10 rounded-sheet bg-bg-surface p-5 text-text-body shadow-2xl sm:p-8 lg:grid-cols-3">
      {COUNTS_LEGEND.map((entry, index) => (
        <div key={entry.title}>
          <Plate scene={entry.scene} firstOrder={index * 2} />
          <dt className="type-subheading mt-5 text-text-primary">{entry.title}</dt>
          <dd className="mt-1.5 text-base text-text-body">{entry.detail}</dd>
        </div>
      ))}
    </dl>
  );
}
