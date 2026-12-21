"use client";

import { useEffect } from "react";

// Share of a tile (or of the screen, for taller tiles) visible before it reveals.
const REVEAL_SHARE = 0.6;

interface RevealState {
  reveal?: "hidden" | "shown";
  from?: "above" | "below";
}

/** Share of a tile the screen can show at once. */
export function fillRatio(tileHeight: number, screenHeight: number): number {
  if (!(tileHeight > 0)) return 1;
  return Math.min(1, Math.max(0, screenHeight / tileHeight));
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
  return entry.intersectionRatio >= fullRatio * REVEAL_SHARE
    ? { reveal: "shown", from }
    : { from };
}

function apply(tile: HTMLElement, { reveal, from }: RevealState) {
  const { dataset } = tile;
  if (reveal === "hidden") {
    if (tile.contains(document.activeElement)) return;
    Object.assign(dataset, { reveal, revealFrom: from });
    return;
  }
  // A shown tile keeps its direction until it hides again.
  if (dataset.reveal === "shown") return;
  // Not hidden yet, so visible: no direction, or showing it would blank out first.
  if (!dataset.reveal) {
    if (reveal) dataset.reveal = reveal;
    return;
  }
  if (from && dataset.revealFrom !== from) {
    dataset.revealFrom = from;
    // Apply the new hidden side before revealing, or the wipe starts from the old one.
    if (reveal) void tile.offsetHeight;
  }
  if (reveal) dataset.reveal = reveal;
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
    const observers = new Map<HTMLElement, IntersectionObserver>();
    const measured = new Map<HTMLElement, string>();

    // One observer per tile: a tile taller than the screen tops out below
    // ratio 1, so its threshold depends on its own height.
    const watch = (tile: HTMLElement) => {
      const size = `${tile.offsetHeight}x${window.innerHeight}`;
      if (measured.get(tile) === size) return;
      measured.set(tile, size);
      observers.get(tile)?.disconnect();
      const full = fillRatio(tile.offsetHeight, window.innerHeight);
      const observer = new IntersectionObserver(
        (entries) => entries.forEach((e) => apply(tile, revealState(e, full))),
        { threshold: [0, full * REVEAL_SHARE] },
      );
      observer.observe(tile);
      observers.set(tile, observer);
    };
    const watchAll = () => tiles.forEach(watch);
    const resizeObserver =
      typeof ResizeObserver === "function"
        ? new ResizeObserver((entries) =>
            entries.forEach((e) => watch(e.target as HTMLElement)),
          )
        : null;

    watchAll();
    tiles.forEach((tile) => resizeObserver?.observe(tile));
    window.addEventListener("resize", watchAll);
    document.addEventListener("focusin", revealFocusedTile);
    return () => {
      observers.forEach((observer) => observer.disconnect());
      resizeObserver?.disconnect();
      window.removeEventListener("resize", watchAll);
      document.removeEventListener("focusin", revealFocusedTile);
      tiles.forEach((tile) => {
        delete tile.dataset.reveal;
        delete tile.dataset.revealFrom;
      });
    };
  }, []);

  return null;
}
