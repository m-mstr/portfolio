import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";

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
function observer() {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: typeof onIntersect) {
        onIntersect = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
}

const figure = () => screen.getByRole("figure");

afterEach(() => {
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
    render(<ArchitectureDiagram stages={STAGES} caption="How it flows" />);

    expect(figure().dataset.diagram).toBe("waiting");

    act(() => onIntersect([{ isIntersecting: true }]));

    expect(figure().dataset.diagram).toBe("shown");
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
