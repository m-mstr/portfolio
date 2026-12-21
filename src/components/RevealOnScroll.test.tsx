import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { RevealOnScroll, revealState } from "./RevealOnScroll";

const SCREEN = 1000;

function entry(tileHeight: number, visibleHeight: number, top = SCREEN) {
  return {
    isIntersecting: visibleHeight > 0,
    boundingClientRect: { height: tileHeight, top },
    intersectionRect: { height: visibleHeight },
    rootBounds: { height: SCREEN },
  } as IntersectionObserverEntry;
}

describe("revealState", () => {
  test("hides a tile that is fully off screen, noting which side", () => {
    expect(revealState(entry(200, 0, SCREEN + 50))).toEqual({
      reveal: "hidden",
      from: "below",
    });
    expect(revealState(entry(200, 0, -250))).toEqual({
      reveal: "hidden",
      from: "above",
    });
  });

  test("notes which edge a partly visible tile is crossing", () => {
    expect(revealState(entry(200, 150, -50))).toEqual({ from: "above" });
    expect(revealState(entry(200, 150, SCREEN - 150))).toEqual({
      from: "below",
    });
  });

  test("shows a tile once it is fully on screen", () => {
    expect(revealState(entry(200, 200, 300))).toEqual({ reveal: "shown" });
  });

  test("shows a tile taller than the screen once it fills the screen", () => {
    expect(revealState(entry(1500, SCREEN, -100))).toEqual({
      reveal: "shown",
    });
  });
});

describe("RevealOnScroll", () => {
  let callback: IntersectionObserverCallback | undefined;
  const disconnect = vi.fn();
  let tile: HTMLElement;

  class FakeIntersectionObserver {
    constructor(cb: IntersectionObserverCallback) {
      callback = cb;
    }
    observe = vi.fn();
    disconnect = disconnect;
  }

  const report = (tileHeight: number, visibleHeight: number, top = SCREEN) =>
    act(() =>
      callback!(
        [{ ...entry(tileHeight, visibleHeight, top), target: tile }],
        {} as IntersectionObserver,
      ),
    );

  beforeEach(() => {
    callback = undefined;
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    document.body.innerHTML = `<div class="reveal"></div>`;
    tile = document.querySelector(".reveal")!;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
    document.body.innerHTML = "";
  });

  test("replays the reveal from whichever side the tile scrolls in", () => {
    render(<RevealOnScroll />);

    report(200, 0);
    expect(tile.dataset).toMatchObject({
      reveal: "hidden",
      revealFrom: "below",
    });
    report(200, 200, 300);
    expect(tile.dataset).toMatchObject({
      reveal: "shown",
      revealFrom: "below",
    });
    report(200, 150, -50);
    expect(tile.dataset.revealFrom).toBe("below");
    report(200, 0, SCREEN + 50);
    report(200, 150, -50);
    expect(tile.dataset).toMatchObject({
      reveal: "hidden",
      revealFrom: "above",
    });
    report(200, 200, 300);
    expect(tile.dataset).toMatchObject({
      reveal: "shown",
      revealFrom: "above",
    });
  });

  test("shows every tile again when it goes away", () => {
    const { unmount } = render(<RevealOnScroll />);
    report(200, 0);

    unmount();

    expect(tile.dataset.reveal).toBeUndefined();
    expect(tile.dataset.revealFrom).toBeUndefined();
    expect(disconnect).toHaveBeenCalled();
  });

  test("does nothing when the system asks for reduced motion", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));

    render(<RevealOnScroll />);

    expect(callback).toBeUndefined();
  });

  test("does nothing in a browser without IntersectionObserver", () => {
    vi.stubGlobal("IntersectionObserver", undefined);

    render(<RevealOnScroll />);

    expect(tile.dataset.reveal).toBeUndefined();
  });
});
