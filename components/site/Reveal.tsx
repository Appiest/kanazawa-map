"use client";

import type { CSSProperties, ReactNode } from "react";
import { useEnterView } from "./useEnterView";

type Props = {
  children: ReactNode;
  className?: string;
  /** Brings the children in one after another instead of moving the block as one piece. */
  stagger?: boolean;
  delayMs?: number;
};

function motionClass(stagger: boolean, className: string): string {
  return `${stagger ? "reveal-stagger" : "reveal-rise"} ${className}`;
}

function delayStyle(delayMs: number): CSSProperties {
  return { "--reveal-delay": `${delayMs}ms` } as CSSProperties;
}

/** Content that settles into place the first time it scrolls into view. */
export function Reveal({ children, className = "", stagger = false, delayMs = 0 }: Props) {
  const ref = useEnterView<HTMLDivElement>();
  return (
    <div ref={ref} className={motionClass(stagger, className)} style={delayStyle(delayMs)}>
      {children}
    </div>
  );
}

/** A list whose items arrive one after another. */
export function RevealList({ children, className = "", delayMs = 0 }: Omit<Props, "stagger">) {
  const ref = useEnterView<HTMLUListElement>();
  return (
    <ul ref={ref} className={motionClass(true, className)} style={delayStyle(delayMs)}>
      {children}
    </ul>
  );
}
