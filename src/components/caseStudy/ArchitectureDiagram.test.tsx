import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";

import { setMotion } from "@/lib/motion";

import { ArchitectureDiagram } from "./ArchitectureDiagram";

const STAGES = [
  { name: "Sources", items: ["An API"] },
  { name: "Warehouse", items: ["raw_table"] },
];

function motion(reduced: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("reduce") ? reduced : false,
  }));
}

let onIntersect: (entries: { isIntersecting: boolean }[]) => void = () => {};
let options: IntersectionObserverInit | undefined;
function observer() {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(
        callback: typeof onIntersect,
        init?: IntersectionObserverInit,
      ) {
        onIntersect = callback;
        options = init;
      }
      observe() {}
      disconnect() {}
    },
  );
}

const figure = () => screen.getByRole("figure");

// Where the diagram's top sits when the page loads, from the top of the screen.
function placeTopAt(top: number) {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
    top,
    bottom: top + 300,
  } as DOMRect);
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  delete document.documentElement.dataset.motion;
});

describe("ArchitectureDiagram", () => {
  test("lists every stage and its parts, with the arrows hidden from screen readers", () => {
    motion(false);
    render(<ArchitectureDiagram stages={STAGES} caption="How it flows" />);

    expect(screen.getByRole("list", { name: /pipeline/i })).toBeTruthy();
    expect(screen.getByText("raw_table")).toBeTruthy();
    for (const arrow of document.querySelectorAll("[data-arrow]")) {
      expect(arrow.getAttribute("aria-hidden")).toBe("true");
    }
  });

  test("waits off screen, then plays once it scrolls into view", () => {
    motion(false);
    observer();
    placeTopAt(window.innerHeight + 100);
    render(<ArchitectureDiagram stages={STAGES} caption="How it flows" />);

    expect(figure().dataset.diagram).toBe("waiting");

    act(() => onIntersect([{ isIntersecting: true }]));

    expect(figure().dataset.diagram).toBe("shown");
  });

  test("stays as it is when the page loads with it already in view", () => {
    motion(false);
    observer();
    placeTopAt(window.innerHeight * 0.5);
    render(<ArchitectureDiagram stages={STAGES} caption="How it flows" />);

    expect(figure().dataset.diagram).toBeUndefined();
  });

  test("plays once its top is 15% up the screen, however tall it is", () => {
    motion(false);
    observer();
    render(<ArchitectureDiagram stages={STAGES} caption="How it flows" />);

    // The screen's bottom 15% doesn't count; any part above it does.
    expect(options?.rootMargin).toBe("0px 0px -15% 0px");
    expect(options?.threshold ?? 0).toBe(0);
  });

  test("shows everything at once when motion is switched off while it waits", () => {
    motion(false);
    observer();
    placeTopAt(window.innerHeight + 100);
    render(<ArchitectureDiagram stages={STAGES} caption="How it flows" />);
    expect(figure().dataset.diagram).toBe("waiting");

    act(() => setMotion("off"));

    expect(figure().dataset.diagram).toBeUndefined();
  });

  test("shows everything at once with reduced motion or motion off", () => {
    motion(true);
    observer();
    render(<ArchitectureDiagram stages={STAGES} caption="How it flows" />);
    expect(figure().dataset.diagram).toBeUndefined();
  });

  test("shows everything at once when the motion switch is off", () => {
    motion(false);
    observer();
    document.documentElement.dataset.motion = "off";
    render(<ArchitectureDiagram stages={STAGES} caption="How it flows" />);
    expect(figure().dataset.diagram).toBeUndefined();
  });
});
