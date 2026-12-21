"use client";

import { useEffect } from "react";

// Slack for sub-pixel rounding and fractional zoom.
const RATIO_TOLERANCE = 0.01;

interface RevealState {
  reveal?: "hidden" | "shown";
  from?: "above" | "below";
}

/** Share of a tile the screen can show at once. */
export function fillRatio(tileHeight: number, screenHeight: number): number {
  return Math.min(1, screenHeight / tileHeight);
}

export function revealState(
  entry: IntersectionObserverEntry,
  fullRatio: number,
): RevealState {
  const from =
    entry.boundingClientRect.top < (entry.rootBounds?.top ?? 0)
      ? "above"
      : "below";
  if (!entry.isIntersecting) return { reveal: "hidden", from };
  return entry.intersectionRatio >= fullRatio - RATIO_TOLERANCE
    ? { reveal: "shown" }
    : { from };
}

function apply(tile: HTMLElement, { reveal, from }: RevealState) {
  if (reveal) tile.dataset.reveal = reveal;
  // Only while hidden: changing a shown tile's direction restarts its transition.
  if (from && tile.dataset.reveal === "hidden") tile.dataset.revealFrom = from;
}

function revealFocusedTile(event: FocusEvent) {
  const tile = (event.target as Element).closest<HTMLElement>(".reveal");
  if (tile?.dataset.reveal === "hidden") tile.dataset.reveal = "shown";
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

    const tiles = [...document.querySelectorAll<HTMLElement>(".reveal")];
    let observers: IntersectionObserver[] = [];

    // One observer per tile: a tile taller than the screen tops out below
    // ratio 1, so it needs a threshold at the share it can actually reach.
    const observeTiles = () => {
      observers.forEach((observer) => observer.disconnect());
      observers = tiles.map((tile) => {
        const full = fillRatio(tile.offsetHeight, window.innerHeight);
        const observer = new IntersectionObserver(
          (entries) =>
            entries.forEach((e) => apply(tile, revealState(e, full))),
          { threshold: [0, full - RATIO_TOLERANCE] },
        );
        observer.observe(tile);
        return observer;
      });
    };

    observeTiles();
    window.addEventListener("resize", observeTiles);
    document.addEventListener("focusin", revealFocusedTile);
    return () => {
      observers.forEach((observer) => observer.disconnect());
      window.removeEventListener("resize", observeTiles);
      document.removeEventListener("focusin", revealFocusedTile);
      tiles.forEach((tile) => {
        delete tile.dataset.reveal;
        delete tile.dataset.revealFrom;
      });
    };
  }, []);

  return null;
}
