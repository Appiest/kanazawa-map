"use client";

import { useEffect, useRef } from "react";
import type { Map as MapLibreMap } from "maplibre-gl";
import { hexOf } from "@/styles/palette";

const BODY = hexOf("paper", 50);
const SHADE = hexOf("water", 100);
const EDGE = hexOf("water", 300);
const GROUND_SHADOW = `${hexOf("ink", 900)}12`;

/**
 * Two cumulus outlines, drawn as a run of round bumps on a flat base. The
 * shade is the same outline pushed down and clipped by the base, so the
 * underside of every bump darkens the way a painted cloud does.
 */
const SHAPES = [
  {
    width: 220,
    height: 110,
    body: "M18 96C4 96 2 76 18 72C14 50 40 40 56 52C60 24 98 14 114 40C126 14 168 18 170 50C192 44 210 62 200 80C214 84 212 96 198 96Z",
    shade: "M18 96C10 96 6 88 12 82C30 92 50 86 60 78C76 92 104 92 116 80C134 92 166 90 178 78C192 88 206 86 206 90C206 94 202 96 198 96Z",
  },
  {
    width: 160,
    height: 84,
    body: "M14 72C2 72 2 56 16 54C14 36 36 30 48 40C54 16 88 12 98 34C114 26 136 38 132 54C150 52 156 72 142 72Z",
    shade: "M14 72C8 72 6 66 10 62C24 70 40 66 48 60C62 70 84 70 96 62C110 70 130 68 140 62C150 66 150 72 142 72Z",
  },
] as const;

type Cloud = { shape: 0 | 1; top: number; left: number; scale: number; duration: number; delay: number };

/** Where each cloud sits when motion is off, and how fast it crosses when it is on. */
const CLOUDS: Cloud[] = [
  { shape: 0, top: 14, left: 8, scale: 1, duration: 140, delay: -30 },
  { shape: 1, top: 38, left: 62, scale: 0.8, duration: 170, delay: -95 },
  { shape: 0, top: 62, left: 30, scale: 0.7, duration: 190, delay: -60 },
  { shape: 1, top: 22, left: 84, scale: 1.1, duration: 150, delay: -125 },
];

/** Fully there at the whole-country view, gone by the time a region fills the screen. */
function opacityAt(zoom: number): number {
  return Math.min(1, Math.max(0, (6.2 - zoom) / 2.2));
}

function CloudArt({ shape, scale }: Pick<Cloud, "shape" | "scale">) {
  const { width, height, body, shade } = SHAPES[shape];
  return (
    <svg viewBox={`0 0 ${width} ${height + 40}`} width={width * scale} height={(height + 40) * scale} aria-hidden>
      <defs>
        <filter id={`cloud-shadow-${shape}`} x="-20%" y="-100%" width="140%" height="300%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      <ellipse cx={width / 2 + 16} cy={height + 18} rx={width * 0.36} ry={8} fill={GROUND_SHADOW} filter={`url(#cloud-shadow-${shape})`} />
      <path d={body} fill={BODY} />
      <path d={shade} fill={SHADE} />
      <path d={body} fill="none" stroke={EDGE} strokeWidth={2} strokeLinejoin="round" />
      <path d="M60 46C64 38 72 34 80 34" fill="none" stroke={BODY} strokeWidth={3} strokeLinecap="round" opacity={0.9} />
    </svg>
  );
}

/**
 * A few painted clouds drifting slowly over the country, the way the opening
 * shot of an animated film floats above the land. They thin out as the view
 * closes in on a city, never take a tap, and hold still for anyone who has
 * asked for less motion.
 */
export function MapClouds({ map }: { map: MapLibreMap | null }) {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!map) return;
    const fade = () => {
      if (layer.current) layer.current.style.opacity = String(opacityAt(map.getZoom()));
    };
    fade();
    map.on("zoom", fade);
    return () => {
      map.off("zoom", fade);
    };
  }, [map]);

  return (
    <div ref={layer} className="pointer-events-none absolute inset-0 overflow-hidden opacity-0" aria-hidden>
      {CLOUDS.map((cloud) => (
        <div
          key={`${cloud.shape}-${cloud.top}`}
          className="absolute animate-cloud motion-reduce:animate-none"
          style={{
            top: `${cloud.top}%`,
            left: `${cloud.left}%`,
            animationDuration: `${cloud.duration}s`,
            animationDelay: `${cloud.delay}s`,
          }}
        >
          <CloudArt shape={cloud.shape} scale={cloud.scale} />
        </div>
      ))}
    </div>
  );
}
