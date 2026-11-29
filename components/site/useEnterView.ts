"use client";

import { useEffect, useRef } from "react";

function isAlreadyOnScreen(node: HTMLElement): boolean {
  return node.getBoundingClientRect().top < window.innerHeight;
}

/**
 * Marks an element `data-enter="waiting"` while it is still below the screen
 * and `data-enter="entered"` once it scrolls in, and the stylesheet animates
 * between the two. Anything already on screen when the page loads is left
 * alone, and so is everything when scripts never run, so content is never
 * hidden waiting for an animation that will not come.
 */
export function useEnterView<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || isAlreadyOnScreen(node)) return;

    node.dataset.enter = "waiting";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        node.dataset.enter = "entered";
        observer.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return ref;
}
