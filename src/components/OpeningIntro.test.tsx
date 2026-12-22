import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { OPENING } from "@/content/opening";
import { INTRO, introTimeline } from "@/lib/introTimeline";
import { setMotion } from "@/lib/motion";

import { OpeningIntro } from "./OpeningIntro";

// Math.random is pinned to 0, so the schedule is the fastest one.
const T = introTimeline(OPENING.typing, 3, () => 0);
const html = document.documentElement;

function renderIntro() {
  return render(<OpeningIntro copy={<h1>Name</h1>} chart={<p>Chart</p>} />);
}
const typed = () => document.querySelector("[data-typed]")?.textContent;
const shownRows = () => document.querySelectorAll('[data-row="shown"]').length;
const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));

function motion(reduced: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("reduce") ? reduced : false,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(Math, "random").mockReturnValue(0);
  motion(false);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  delete html.dataset.intro;
  delete html.dataset.motion;
  localStorage.clear();
});

describe("OpeningIntro without the intro", () => {
  test("goes straight to the finished hero and the point field when the page did not ask for the intro", () => {
    renderIntro();
    advance(0);

    expect(html.dataset.intro).toBe("done");
    expect(typed()).toBeUndefined();
    expect(shownRows()).toBe(3);
    expect(screen.queryByRole("button", { name: /skip intro/i })).toBeNull();
  });

  test("starts the point field when motion is turned back on", () => {
    html.dataset.motion = "off";
    renderIntro();

    act(() => setMotion("on"));

    expect(html.dataset.intro).toBe("done");
  });

  test("changes nothing when motion is turned off on the static hero", () => {
    html.dataset.motion = "off";
    renderIntro();
    expect(html.dataset.intro).toBeUndefined();

    act(() => setMotion("off"));

    expect(html.dataset.intro).toBeUndefined();
  });

  test("keeps the static hero when motion is turned on but the system reduces motion", () => {
    html.dataset.motion = "off";
    motion(true);
    renderIntro();

    act(() => setMotion("on"));

    expect(html.dataset.intro).toBeUndefined();
  });

  test("shows the finished terminal when the system asks for reduced motion", () => {
    html.dataset.intro = "pending";
    motion(true);
    renderIntro();

    expect(html.dataset.intro).toBeUndefined();
    expect(typed()).toBeUndefined();
    expect(shownRows()).toBe(3);
  });
});

describe("OpeningIntro playing", () => {
  beforeEach(() => {
    html.dataset.intro = "pending";
  });

  test("types the query key by key, with nothing typed at first", () => {
    renderIntro();

    expect(html.dataset.intro).toBe("typing");
    expect(typed()).toBe("");
    advance(T.keys[2].at);
    expect(typed()).toBe("sel");
  });

  test("keeps the whole query readable by screen readers while it types", () => {
    renderIntro();

    expect(
      screen.getByText(OPENING.query, { normalizer: (text) => text }),
    ).toBeDefined();
  });

  test("blinks the cursor only while pausing", () => {
    renderIntro();
    const cursor = () =>
      document
        .querySelector("[data-typed] [data-cursor]")
        ?.getAttribute("data-cursor");

    advance(T.keys[3].at);
    expect(cursor()).toBe("solid");
    advance(T.pauses[0].from - T.keys[3].at);
    expect(cursor()).toBe("blink");
    advance(T.pauses[0].to - T.pauses[0].from + INTRO.keyMs);
    expect(cursor()).toBe("solid");
  });

  test("hides the result until the query has run, then shows the rows one by one", () => {
    renderIntro();

    advance(T.resultAt - 1);
    expect(html.dataset.intro).toBe("typing");
    expect(shownRows()).toBe(0);
    advance(1);
    expect(html.dataset.intro).toBe("result");
    advance(T.rowAt[0] - T.resultAt);
    expect(shownRows()).toBe(1);
    advance(T.rowAt[2] - T.rowAt[0]);
    expect(shownRows()).toBe(3);
  });

  test("builds the chart, then breaks and brings the hero in", () => {
    renderIntro();

    advance(T.chartAt);
    expect(html.dataset.intro).toBe("chart");
    advance(T.breakAt - T.chartAt);
    expect(html.dataset.intro).toBe("done");
    expect(typed()).toBeUndefined();
    expect(screen.queryByRole("button", { name: /skip intro/i })).toBeNull();
  });

  test("skips to the end on any key", () => {
    renderIntro();

    advance(T.keys[4].at);
    fireEvent.keyDown(window, { key: "a" });

    expect(html.dataset.intro).toBe("done");
    expect(shownRows()).toBe(3);
  });

  test("skips to the end on a click outside the hero, like on the hidden header", () => {
    renderIntro();

    fireEvent.click(document.body);

    expect(html.dataset.intro).toBe("done");
  });

  test("skips to the end from the skip button", () => {
    renderIntro();

    fireEvent.click(screen.getByRole("button", { name: /skip intro/i }));

    expect(html.dataset.intro).toBe("done");
  });

  test("skips the intro when the page has been loading longer than the 12s failsafe", () => {
    vi.spyOn(performance, "now").mockReturnValue(11_500);
    renderIntro();
    advance(0);

    expect(html.dataset.intro).toBe("done");
    expect(typed()).toBeUndefined();
    expect(shownRows()).toBe(3);
  });

  test("skips the intro when the page opens scrolled down", () => {
    vi.spyOn(window, "scrollY", "get").mockReturnValue(400);
    renderIntro();
    advance(0);

    expect(html.dataset.intro).toBe("done");
    expect(typed()).toBeUndefined();
  });

  test("ends the intro when the visitor scrolls", () => {
    renderIntro();

    fireEvent.scroll(window);

    expect(html.dataset.intro).toBe("done");
  });

  test("ends the intro when motion is turned off", () => {
    renderIntro();

    act(() => setMotion("off"));

    expect(html.dataset.intro).toBe("done");
    expect(shownRows()).toBe(3);
  });

  test("stops its timers when it goes away", () => {
    const { unmount } = renderIntro();

    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});
