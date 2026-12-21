"use client";

import { useEffect } from "react";

// 5% steps: tiles taller than the screen never reach ratio 1.
const THRESHOLDS = Array.from({ length: 21 }, (_, i) => i / 20);
const SUBPIXEL_TOLERANCE_PX = 1;

interface RevealState {
  reveal?: "hidden" | "shown";
  from?: "above" | "below";
}

export function revealState(entry: IntersectionObserverEntry): RevealState {
  const { top, height } = entry.boundingClientRect;
  const from = top < (entry.rootBounds?.top ?? 0) ? "above" : "below";
  if (!entry.isIntersecting) return { reveal: "hidden", from };

  const fullHeight = Math.min(height, entry.rootBounds?.height ?? Infinity);
  return entry.intersectionRect.height >= fullHeight - SUBPIXEL_TOLERANCE_PX
    ? { reveal: "shown" }
    : { from };
}

// Only this script hides tiles, so without JS they all show.
export function RevealOnScroll() {
  useEffect(() => {
    if (
      typeof IntersectionObserver !== "function" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const tiles = document.querySelectorAll<HTMLElement>(".reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const { reveal, from } = revealState(entry);
          const { dataset } = entry.target as HTMLElement;
          if (reveal) dataset.reveal = reveal;
          // Only while hidden: changing a shown tile's direction restarts its transition.
          if (from && dataset.reveal === "hidden") dataset.revealFrom = from;
        }
      },
      { threshold: THRESHOLDS },
    );
    tiles.forEach((tile) => observer.observe(tile));

    return () => {
      observer.disconnect();
      tiles.forEach((tile) => {
        delete tile.dataset.reveal;
        delete tile.dataset.revealFrom;
      });
    };
  }, []);

  return null;
}
