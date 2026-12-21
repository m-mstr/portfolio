import { afterEach, describe, expect, test, vi } from "vitest";

import { getMotion, MOTION_KEY, setMotion, subscribeMotion } from "./motion";

const html = document.documentElement;

afterEach(() => {
  vi.restoreAllMocks();
  delete html.dataset.motion;
  localStorage.clear();
});

describe("motion setting", () => {
  test("is on unless <html> says off", () => {
    expect(getMotion()).toBe("on");

    html.dataset.motion = "off";

    expect(getMotion()).toBe("off");
  });

  test("turning it off marks <html>, remembers it and tells listeners", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeMotion(listener);

    setMotion("off");

    expect(html.dataset.motion).toBe("off");
    expect(localStorage.getItem(MOTION_KEY)).toBe("off");
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
  });

  test("turning it back on clears the mark and remembers that too", () => {
    setMotion("off");

    setMotion("on");

    expect(html.dataset.motion).toBeUndefined();
    expect(localStorage.getItem(MOTION_KEY)).toBe("on");
  });

  test("still works for this visit when the browser blocks storage", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });

    expect(() => setMotion("off")).not.toThrow();
    expect(getMotion()).toBe("off");
  });
});
