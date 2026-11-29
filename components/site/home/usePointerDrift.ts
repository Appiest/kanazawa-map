"use client";

import type { PointerEvent } from "react";
import { useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";

const SETTLE = { stiffness: 70, damping: 22, mass: 0.7 } as const;

export type Pointer = { x: MotionValue<number>; y: MotionValue<number> };

/**
 * Where the pointer is over a region, from -0.5 to 0.5 on each axis, eased so
 * layers glide rather than jump. It stays at rest for anybody who has asked
 * for less movement, and on touch screens, where nothing hovers.
 */
export function usePointerDrift() {
  const still = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const pointer: Pointer = { x: useSpring(rawX, SETTLE), y: useSpring(rawY, SETTLE) };

  const track = (event: PointerEvent<HTMLElement>) => {
    if (still || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    rawX.set((event.clientX - box.left) / box.width - 0.5);
    rawY.set((event.clientY - box.top) / box.height - 0.5);
  };
  const release = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return { pointer, track, release };
}

/** How far one layer moves, in pixels, when the pointer crosses the whole region. Nearer layers move further. */
export function useLayerShift(pointer: Pointer, reach: number) {
  return {
    x: useTransform(pointer.x, (value) => value * reach),
    y: useTransform(pointer.y, (value) => value * reach * 0.6),
  };
}
