import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { RevealOnScroll, revealRatio, revealState } from "./RevealOnScroll";

const SCREEN = 1000;

function entry(tileHeight: number, visibleHeight: number, top = SCREEN) {
  return {
    isIntersecting: visibleHeight > 0,
    intersectionRatio: visibleHeight / tileHeight,
    boundingClientRect: { height: tileHeight, top },
    rootBounds: { top: 0, height: SCREEN },
  } as IntersectionObserverEntry;
}

describe("revealRatio", () => {
  test("needs the strip 15% up from the screen's bottom covered by the tile", () => {
    expect(revealRatio(200, SCREEN)).toBe(0.75);
    expect(revealRatio(1250, SCREEN)).toBe(0.12);
  });

  test("needs all of a tile shorter than that strip", () => {
    expect(revealRatio(100, SCREEN)).toBe(1);
  });

  test("is 1 for a tile with no height", () => {
    expect(revealRatio(0, 0)).toBe(1);
  });
});

describe("revealState", () => {
  test("hides a tile that is fully off screen, noting which side", () => {
    expect(revealState(entry(200, 0, SCREEN + 50), 1)).toEqual({
      reveal: "hidden",
      from: "below",
    });
    expect(revealState(entry(200, 0, -250), 1)).toEqual({
      reveal: "hidden",
      from: "above",
    });
  });

  test("notes which edge a partly visible tile is crossing", () => {
    expect(revealState(entry(200, 100, -100), 1)).toEqual({ from: "above" });
    expect(revealState(entry(200, 100, SCREEN - 100), 1)).toEqual({
      from: "below",
    });
  });

  test("shows a tile once its top is 15% of the way up the screen, noting which side", () => {
    expect(revealState(entry(200, 150, SCREEN - 150), 0.75)).toEqual({
      reveal: "shown",
      from: "below",
    });
    expect(revealState(entry(200, 150, -50), 0.75)).toEqual({
      reveal: "shown",
      from: "above",
    });
  });

  test("shows a tile taller than the screen at the same point", () => {
    expect(revealState(entry(1250, 150, SCREEN - 150), 0.12)).toEqual({
      reveal: "shown",
      from: "below",
    });
  });
});

describe("RevealOnScroll", () => {
  const observers: {
    callback: IntersectionObserverCallback;
    threshold: number[];
  }[] = [];
  const disconnect = vi.fn();
  let tile: HTMLElement;
  let link: HTMLElement;

  class FakeIntersectionObserver {
    constructor(
      callback: IntersectionObserverCallback,
      options: IntersectionObserverInit,
    ) {
      observers.push({ callback, threshold: options.threshold as number[] });
    }
    observe = vi.fn();
    disconnect = disconnect;
  }

  const report = (tileHeight: number, visibleHeight: number, top = SCREEN) =>
    act(() =>
      observers
        .at(-1)!
        .callback(
          [{ ...entry(tileHeight, visibleHeight, top), target: tile }],
          {} as IntersectionObserver,
        ),
    );

  beforeEach(() => {
    observers.length = 0;
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    vi.stubGlobal("innerHeight", SCREEN);
    document.body.innerHTML = `<div class="reveal"><a href="#x">Link</a></div>`;
    tile = document.querySelector(".reveal")!;
    link = document.querySelector("a")!;
    Object.defineProperty(tile, "offsetHeight", {
      value: 1250,
      configurable: true,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
    document.body.innerHTML = "";
  });

  test("watches each tile for the share it needs to reveal", () => {
    render(<RevealOnScroll />);

    expect(observers.at(-1)!.threshold).toEqual([0, 0.12]);
  });

  test("replays the reveal from whichever side the tile scrolls in", () => {
    Object.defineProperty(tile, "offsetHeight", { value: 200 });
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
    report(200, 100, -100);
    expect(tile.dataset.revealFrom).toBe("below");
    report(200, 0, -250);
    expect(tile.dataset).toMatchObject({
      reveal: "hidden",
      revealFrom: "above",
    });
    report(200, 100, -100);
    report(200, 150, -50);
    expect(tile.dataset).toMatchObject({
      reveal: "shown",
      revealFrom: "above",
    });
  });

  test("leaves a tile alone that is already mostly on screen at load", () => {
    Object.defineProperty(tile, "offsetHeight", { value: 200 });
    render(<RevealOnScroll />);

    report(200, 150, -50);

    expect(tile.dataset.reveal).toBe("shown");
    expect(tile.dataset.revealFrom).toBeUndefined();
  });

  test("leaves a tile alone that was partly on screen at load", () => {
    Object.defineProperty(tile, "offsetHeight", { value: 200 });
    render(<RevealOnScroll />);
    report(200, 100, -100);

    report(200, 150, -50);

    expect(tile.dataset.reveal).toBe("shown");
    expect(tile.dataset.revealFrom).toBeUndefined();
  });

  test("takes its direction from where it is when it jumps straight to shown", () => {
    Object.defineProperty(tile, "offsetHeight", { value: 200 });
    render(<RevealOnScroll />);
    report(200, 0, -250);
    expect(tile.dataset.revealFrom).toBe("above");

    report(200, 200, 300);

    expect(tile.dataset).toMatchObject({
      reveal: "shown",
      revealFrom: "below",
    });
  });

  test("keeps a shown tile's direction while it moves", () => {
    Object.defineProperty(tile, "offsetHeight", { value: 200 });
    render(<RevealOnScroll />);
    report(200, 0, SCREEN + 50);
    report(200, 200, 300);

    report(200, 150, -50);

    expect(tile.dataset.revealFrom).toBe("below");
  });

  test("shows a hidden tile as soon as keyboard focus moves into it", () => {
    render(<RevealOnScroll />);
    report(1250, 0);

    act(() => link.focus());

    expect(tile.dataset.reveal).toBe("shown");
  });

  test("never hides a tile that holds keyboard focus", () => {
    Object.defineProperty(tile, "offsetHeight", { value: 200 });
    render(<RevealOnScroll />);
    report(200, 200, 300);
    act(() => link.focus());

    report(200, 0, -250);

    expect(tile.dataset.reveal).toBe("shown");
  });

  test("keeps thresholds valid when the screen has no height", () => {
    vi.stubGlobal("innerHeight", 0);

    render(<RevealOnScroll />);

    expect(observers.at(-1)!.threshold).toEqual([0, 0]);
  });

  test("does not rebuild a tile's observer when its size is unchanged", () => {
    let onResize: ResizeObserverCallback = () => {};
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: ResizeObserverCallback) {
          onResize = callback;
        }
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
    render(<RevealOnScroll />);
    const created = observers.length;

    act(() =>
      onResize(
        [{ target: tile } as unknown as ResizeObserverEntry],
        {} as ResizeObserver,
      ),
    );

    expect(observers).toHaveLength(created);
  });

  test("re-measures a tile when its size changes", () => {
    let onResize: ResizeObserverCallback = () => {};
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: ResizeObserverCallback) {
          onResize = callback;
        }
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
    Object.defineProperty(tile, "offsetHeight", { value: 200 });
    render(<RevealOnScroll />);

    Object.defineProperty(tile, "offsetHeight", { value: 2000 });
    act(() =>
      onResize(
        [{ target: tile } as unknown as ResizeObserverEntry],
        {} as ResizeObserver,
      ),
    );

    expect(observers.at(-1)!.threshold).toEqual([0, 0.075]);
  });

  test("shows every tile again when it goes away", () => {
    const { unmount } = render(<RevealOnScroll />);
    report(1250, 0);

    unmount();

    expect(tile.dataset.reveal).toBeUndefined();
    expect(tile.dataset.revealFrom).toBeUndefined();
    expect(disconnect).toHaveBeenCalled();
    act(() => link.focus());
    expect(tile.dataset.reveal).toBeUndefined();
  });

  test("does nothing when the system asks for reduced motion", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));

    render(<RevealOnScroll />);

    expect(observers).toHaveLength(0);
  });

  test("does nothing in a browser without IntersectionObserver", () => {
    vi.stubGlobal("IntersectionObserver", undefined);

    render(<RevealOnScroll />);

    expect(tile.dataset.reveal).toBeUndefined();
  });
});
