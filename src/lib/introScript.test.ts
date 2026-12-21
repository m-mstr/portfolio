import { afterEach, describe, expect, test, vi } from "vitest";

import { INTRO_SCRIPT } from "./introScript";

const html = document.documentElement;

function run(path: string, motionAllowed: boolean) {
  window.history.replaceState(null, "", path);
  vi.stubGlobal("matchMedia", () => ({ matches: motionAllowed }));
  new Function(INTRO_SCRIPT)();
}

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
  delete html.dataset.motion;
  window.history.replaceState(null, "", "/");
  delete html.dataset.intro;
});

describe("INTRO_SCRIPT", () => {
  test("asks for the intro on the home page when motion is allowed", () => {
    run("/", true);

    expect(html.dataset.intro).toBe("pending");
  });

  test("leaves the page alone when the system asks for reduced motion", () => {
    run("/", false);

    expect(html.dataset.intro).toBeUndefined();
  });

  test("leaves the page alone when it opens at a section link", () => {
    run("/#projects", true);

    expect(html.dataset.intro).toBeUndefined();
  });

  test("leaves other pages alone", () => {
    run("/missing", true);

    expect(html.dataset.intro).toBeUndefined();
  });

  test("marks motion off and skips the intro when the visitor turned motion off", () => {
    localStorage.setItem("motion", "off");

    run("/", true);

    expect(html.dataset.motion).toBe("off");
    expect(html.dataset.intro).toBeUndefined();
  });

  test("still asks for the intro when the browser blocks storage", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });

    run("/", true);

    expect(html.dataset.intro).toBe("pending");
    vi.restoreAllMocks();
  });

  test("never throws, even without matchMedia", () => {
    vi.stubGlobal("matchMedia", undefined);

    expect(() => new Function(INTRO_SCRIPT)()).not.toThrow();
    expect(html.dataset.intro).toBeUndefined();
  });
});
