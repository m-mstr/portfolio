import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";

import { MOTION_KEY } from "@/lib/motion";

import { MotionToggle } from "./MotionToggle";

const html = document.documentElement;

afterEach(() => {
  delete html.dataset.motion;
  localStorage.clear();
});

describe("MotionToggle", () => {
  test("is a switch labelled Motion, on by default", () => {
    render(<MotionToggle />);

    const toggle = screen.getByRole("switch", { name: /motion/i });

    expect(toggle.getAttribute("aria-checked")).toBe("true");
  });

  test("shows off when the page loaded with motion off", () => {
    html.dataset.motion = "off";
    render(<MotionToggle />);

    expect(screen.getByRole("switch").getAttribute("aria-checked")).toBe(
      "false",
    );
  });

  test("turns motion off and back on, and remembers the choice", () => {
    render(<MotionToggle />);
    const toggle = screen.getByRole("switch");

    fireEvent.click(toggle);

    expect(toggle.getAttribute("aria-checked")).toBe("false");
    expect(html.dataset.motion).toBe("off");
    expect(localStorage.getItem(MOTION_KEY)).toBe("off");

    fireEvent.click(toggle);

    expect(toggle.getAttribute("aria-checked")).toBe("true");
    expect(html.dataset.motion).toBeUndefined();
  });
});
