"use client";

import { useEffect, useRef, useState } from "react";

/** True from the moment an element comes within `margin` of the screen, so heavy things load just before they are seen. */
export function useNearViewport<T extends HTMLElement>(margin = "700px") {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: margin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [margin]);

  return { ref, near };
}
