import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

import { CONTACT } from "../src/content/contact";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const PLAYING = /^(typing|result|chart)$/;

// Any key skips the intro once it is playing.
async function skipIntro(page: Page) {
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-intro", PLAYING);
  await page.keyboard.press("Shift");
  await expect(html).toHaveAttribute("data-intro", "done");
}

const opacity = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((el) => getComputedStyle(el).opacity);

function hexToRgb(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${r}, ${g}, ${b})`;
}

test.describe("Home page", () => {
  test("shows its main heading", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("has a page title with the owner's name", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveTitle(
      "Matt Mister: Data Insights and Reporting Specialist",
    );
  });

  test("lets keyboard users skip straight to the main content", async ({
    page,
  }) => {
    await page.goto("/");

    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", { name: "Skip to content" });
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeVisible();

    await page.keyboard.press("Enter");
    await expect(page.getByRole("main")).toBeFocused();
  });

  test("jumps to a section from the header menu", async ({ page }) => {
    // Short window so Contact starts off screen.
    await page.setViewportSize({ width: 1280, height: 500 });
    await page.goto("/");
    const heading = page.getByRole("heading", { name: "Contact", level: 2 });
    await expect(heading).not.toBeInViewport();

    await page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name: "Contact" })
      .click();

    await expect(page).toHaveURL(/#contact$/);
    await expect(heading).toBeInViewport();
    const headerBox = await page.getByRole("banner").boundingBox();
    const headingBox = await heading.boundingBox();
    expect(headingBox!.y).toBeGreaterThanOrEqual(
      headerBox!.y + headerBox!.height,
    );
  });

  test("keeps the email address out of the HTML but gives visitors a working link", async ({
    page,
    request,
  }) => {
    const address = `${CONTACT.email.user}@${CONTACT.email.domain}`;
    const html = await (await request.get("/")).text();
    expect(html).not.toContain(address);
    expect(html).not.toContain("mailto:");

    await page.goto("/");
    const link = page.getByRole("link", { name: address });
    await expect(link).toHaveAttribute("href", `mailto:${address}`);
  });

  test("serves the resume the Resume link points to", async ({
    page,
    request,
  }) => {
    await page.goto("/");
    const href = await page
      .getByRole("banner")
      .getByRole("link", { name: "Resume" })
      .getAttribute("href");

    const response = await request.get(href!);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toBe("application/pdf");
  });

  test("plays the reveal once 15% of the screen shows the tile, in both scroll directions", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 600 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await skipIntro(page);
    // Needs page room below to scroll the tile fully off the top.
    const tile = page.locator("#experience .reveal").nth(1);
    const place = (edge: "top" | "bottom", shareOfScreen: number) =>
      tile.evaluate(
        (element, [edge, share]) => {
          const box = element.getBoundingClientRect();
          const y = (edge === "top" ? box.top : box.bottom) + window.scrollY;
          window.scrollTo(0, y - window.innerHeight * Number(share));
        },
        [edge, shareOfScreen] as const,
      );

    // Two frames: the observer has delivered any change by then.
    const settle = () =>
      page.evaluate(
        () =>
          new Promise((done) =>
            requestAnimationFrame(() => requestAnimationFrame(done)),
          ),
      );

    // From below: the line is 85% of the way down the screen.
    await expect(tile).toHaveAttribute("data-reveal", "hidden");
    await place("top", 0.9);
    await settle();
    await expect(tile).toHaveAttribute("data-reveal", "hidden");
    await place("top", 0.8);
    await expect(tile).toHaveAttribute("data-reveal", "shown");
    // From above: the line is 15% of the way down.
    await place("bottom", -0.1);
    await expect(tile).toHaveAttribute("data-reveal", "hidden");
    await expect(tile).toHaveAttribute("data-reveal-from", "above");
    await place("bottom", 0.1);
    await settle();
    await expect(tile).toHaveAttribute("data-reveal", "hidden");
    await place("bottom", 0.2);
    await expect(tile).toHaveAttribute("data-reveal", "shown");
    await expect(tile).toHaveAttribute("data-reveal-from", "above");
  });

  test("reveals a tile taller than the screen once its top is 15% up the screen", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 400 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await skipIntro(page);
    const tile = page.locator("#experience .reveal").first();
    expect(
      await tile.evaluate((element) => (element as HTMLElement).offsetHeight),
    ).toBeGreaterThan(400);
    await tile.evaluate((element) => {
      const top = element.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, top - window.innerHeight * 0.9);
    });
    await expect(tile).toHaveAttribute("data-reveal", "hidden");

    // Small wheel steps, like real scrolling: 40px takes the top from 90% to 80% of the way down.
    for (let step = 0; step < 10; step++) await page.mouse.wheel(0, 4);

    await expect(tile).toHaveAttribute("data-reveal", "shown");
  });

  for (const width of [375, 1280]) {
    test(`tabs through the header in the order it shows, left to right, at ${width}px wide`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      // Motion on, so the motion switch shows too.
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.goto("/");

      // Left edges of the header's visible links and buttons, in page (Tab) order.
      const lefts = await page
        .locator("header")
        .evaluate((header) =>
          [...header.querySelectorAll<HTMLElement>("a, button")]
            .filter((element) => element.getClientRects().length > 0)
            .map((element) => Math.round(element.getBoundingClientRect().left)),
        );

      expect(lefts.length).toBeGreaterThan(1);
      expect(lefts).toEqual([...lefts].sort((a, b) => a - b));
    });
  }

  test("reveals the first tile after a header-menu jump on a phone", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await skipIntro(page);
    const tile = page.locator("#experience .reveal").first();
    // Scroll the tile through view and off the top, then jump it below the screen unseen.
    await tile.scrollIntoViewIfNeeded();
    await expect(tile).toHaveAttribute("data-reveal", "shown");
    await page.evaluate(() =>
      window.scrollTo(0, document.documentElement.scrollHeight),
    );
    await expect(tile).toHaveAttribute("data-reveal-from", "above");
    await page.keyboard.press("Home");
    // Home scrolls smoothly; jumping mid-scroll would be carried back up.
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);

    await page.getByRole("button", { name: "Menu" }).click();
    await page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name: "Experience" })
      .click();

    await expect(tile).toHaveAttribute("data-reveal", "shown");
    await expect(tile).toHaveAttribute("data-reveal-from", "below");
  });

  test("prints tiles that were never scrolled into view", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await skipIntro(page);
    const tile = page.locator("#contact .reveal");
    await expect(tile).toHaveAttribute("data-reveal", "hidden");

    await page.emulateMedia({ media: "print" });

    expect(
      await tile.evaluate((element) => getComputedStyle(element).maskImage),
    ).toBe("none");
  });

  test("never leaves keyboard focus inside a hidden tile", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await skipIntro(page);
    const link = page.locator(".reveal a").first();

    for (let tab = 0; tab < 30; tab++) {
      await page.keyboard.press("Tab");
      if (await link.evaluate((element) => element === document.activeElement))
        break;
    }

    await expect(link).toBeFocused();
    await expect(
      link.locator("xpath=ancestor::*[contains(@class,'reveal')][1]"),
    ).not.toHaveAttribute("data-reveal", "hidden");
  });

  test("reveals the last tile at the bottom of the page", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await skipIntro(page);
    const tile = page.locator("#contact .reveal");
    await expect(tile).toHaveAttribute("data-reveal", "hidden");

    await page.evaluate(() =>
      window.scrollTo(0, document.documentElement.scrollHeight),
    );

    await expect(tile).toHaveAttribute("data-reveal", "shown");
  });

  test("keeps every tile still when the system asks for reduced motion", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "networkidle" });

    const tiles = await page.locator(".reveal").evaluateAll((elements) =>
      elements.map((tile) => ({
        reveal: tile.getAttribute("data-reveal"),
        mask: getComputedStyle(tile).maskImage,
      })),
    );
    expect(tiles.length).toBeGreaterThan(0);
    for (const tile of tiles) {
      expect(tile).toEqual({ reveal: null, mask: "none" });
    }
  });

  test("keeps the terminal opaque so its text contrast never depends on the page behind it", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    const terminal = page.locator("[data-terminal-bg]");

    const background = await terminal.evaluate(
      (element) => getComputedStyle(element).backgroundColor,
    );

    expect(background).toMatch(/^rgb\(/);
  });

  test("shows the query result on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");

    await expect(
      page.getByRole("table", { name: "Query result" }),
    ).toBeVisible();
  });

  test("fits a small phone screen without sideways scrolling", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    const nav = page.getByRole("navigation", { name: "Main" });
    for (const link of await nav.getByRole("link").all()) {
      await expect(link).toBeInViewport();
    }
  });

  for (const [width, height] of [
    [360, 740],
    [390, 844],
    [430, 932],
    [667, 375],
    [740, 360],
    [844, 390],
    [932, 430],
    // Sideways phones with the browser's address bar showing.
    [780, 304],
    [844, 300],
    [667, 290],
    [768, 1024],
    [1024, 1366],
    [1024, 768],
    [1280, 720],
    [1366, 768],
    [1440, 900],
    [1920, 1080],
  ] as const) {
    test(`fits the whole opening on a ${width}x${height} screen, nothing overlapping`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/");

      const result = await page.evaluate(() => {
        const box = (selector: string) =>
          document.querySelector(selector)!.getBoundingClientRect();
        const parts = {
          location: box("[data-intro-copy] > p"),
          name: box("h1"),
          tagline: box("[data-intro-copy] > p:nth-of-type(2)"),
          buttons: box("[data-intro-copy] > div"),
          terminal: box("[data-terminal]"),
          chartLabel: box("[data-intro-chart] figure > p"),
          chart: box("[data-intro-chart] figure > div"),
          caption: box("[data-intro-chart] figcaption"),
        };
        const entries = Object.entries(parts);
        const overlaps = entries.flatMap(([a, ra], i) =>
          entries
            .slice(i + 1)
            .filter(
              ([, rb]) =>
                ra.left < rb.right - 1 &&
                rb.left < ra.right - 1 &&
                ra.top < rb.bottom - 1 &&
                rb.top < ra.bottom - 1,
            )
            .map(([b]) => `${a} and ${b}`),
        );
        return {
          heroTop: box("[data-opening]").top,
          heroBottom: box("[data-opening]").bottom,
          copyBottom: box("[data-opening] > .grid").bottom,
          screen: window.innerHeight,
          overlaps,
        };
      });
      expect(result.heroBottom).toBeLessThanOrEqual(result.screen + 0.5);
      expect(result.overlaps).toEqual([]);
      // The text and terminal take at least half the opening; the chart never more than the rest.
      expect(result.copyBottom - result.heroTop).toBeGreaterThanOrEqual(
        (result.heroBottom - result.heroTop) / 2 - 0.5,
      );
    });
  }

  test("uses the self-hosted fonts", async ({ page }) => {
    await page.goto("/");

    // System fonts aren't in document.fonts, so they count as 0.
    const fonts = await page.evaluate(async () => {
      const firstFamily = (value: string) => value.split(",")[0].trim();
      const sans = firstFamily(getComputedStyle(document.body).fontFamily);
      const mono = firstFamily(
        getComputedStyle(document.documentElement).getPropertyValue(
          "--font-jetbrains-mono",
        ),
      );
      const count = async (family: string, weight: number) =>
        family
          ? (await document.fonts.load(`${weight} 16px ${family}`)).length
          : 0;
      return {
        sans,
        mono,
        sansRegular: await count(sans, 400),
        sansBold: await count(sans, 700),
        monoRegular: await count(mono, 400),
        monoBold: await count(mono, 700),
      };
    });

    expect(fonts.sans, "body font family").not.toBe("");
    expect(fonts.mono, "--font-jetbrains-mono variable").not.toBe("");
    expect(fonts).toMatchObject({
      sansRegular: 1,
      sansBold: 1,
      monoRegular: 1,
      monoBold: 1,
    });
  });

  const TOKENS = [
    "page",
    "tile",
    "line",
    "ink",
    "muted",
    "accent",
    "highlight",
    "on-highlight",
  ] as const;
  const PALETTE = {
    light: {
      background: "rgb(238, 240, 246)",
      text: "rgb(13, 16, 32)",
      tokens: {
        page: "#eef0f6",
        tile: "#ffffff",
        line: "#d3d8e6",
        ink: "#0d1020",
        muted: "#4a5068",
        accent: "#0369a1",
        highlight: "#bae6fd",
        "on-highlight": "#0d1020",
      },
    },
    dark: {
      background: "rgb(6, 8, 14)",
      text: "rgb(238, 241, 250)",
      tokens: {
        page: "#06080e",
        tile: "#11141f",
        line: "#232a3d",
        ink: "#eef1fa",
        muted: "#9aa3bd",
        accent: "#7dd3fc",
        highlight: "#7dd3fc",
        "on-highlight": "#0d1020",
      },
    },
  } as const;

  for (const colorScheme of ["light", "dark"] as const) {
    test(`uses the ${colorScheme} palette when the system is in ${colorScheme} mode`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto("/");

      const colors = await page.evaluate((tokenNames) => {
        const root = getComputedStyle(document.documentElement);
        const body = getComputedStyle(document.body);
        return {
          background: body.backgroundColor,
          text: body.color,
          // Resolved by the browser, so #fff vs #ffffff can't fail.
          tokens: Object.fromEntries(
            tokenNames.map((name) => {
              const probe = document.createElement("span");
              probe.style.color = `var(--${name})`;
              document.body.append(probe);
              const rgb = getComputedStyle(probe).color;
              probe.remove();
              return [name, rgb];
            }),
          ),
          colorScheme: root.colorScheme,
        };
      }, TOKENS);

      const expected = PALETTE[colorScheme];
      expect(colors).toEqual({
        ...expected,
        tokens: Object.fromEntries(
          Object.entries(expected.tokens).map(([name, hex]) => [
            name,
            hexToRgb(hex),
          ]),
        ),
        colorScheme: "light dark",
      });
    });
  }

  for (const colorScheme of ["light", "dark"] as const) {
    test(`has no detectable accessibility problems in ${colorScheme} mode`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto("/");

      const results = await new AxeBuilder({ page })
        .withTags(WCAG_TAGS)
        .analyze();

      expect(results.violations).toEqual([]);
    });
  }
});

test.describe("Opening intro", () => {
  test.use({ reducedMotion: "no-preference" });

  test("starts with only the terminal, then types the query", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.locator("[data-typed]")).toHaveText(/^sel/);
    expect(await opacity(page, "h1")).toBe("0");
    expect(await opacity(page, "body > header")).toBe("0");
    await expect(
      page.getByRole("button", { name: "Skip intro" }),
    ).toBeVisible();
    // Hidden links must not catch the click that skips the intro.
    expect(
      await page
        .getByRole("link", { name: /see my work/i })
        .evaluate((el) => getComputedStyle(el.parentElement!).pointerEvents),
    ).toBe("none");
  });

  test("plays through to the hero and the point field", async ({ page }) => {
    test.slow();
    await page.goto("/");
    const html = page.locator("html");

    await expect(html).toHaveAttribute("data-intro", "chart", {
      timeout: 12_000,
    });
    await expect(html).toHaveAttribute("data-intro", "done", {
      timeout: 8_000,
    });

    await expect.poll(() => opacity(page, "h1")).toBe("1");
    await expect.poll(() => opacity(page, "body > header")).toBe("1");
    await expect(page.getByRole("button", { name: "Skip intro" })).toHaveCount(
      0,
    );
    const painted = await page
      .locator("[data-opening] canvas")
      .evaluate((canvas: HTMLCanvasElement) =>
        canvas
          .getContext("2d")!
          .getImageData(0, 0, canvas.width, canvas.height)
          .data.some((value, i) => i % 4 === 3 && value > 0),
      );
    expect(painted).toBe(true);
  });

  for (const [label, width, height] of [
    ["a phone held upright", 360, 740],
    ["a phone held sideways", 844, 390],
    ["a desktop", 1440, 900],
  ] as const) {
    test(`on ${label}, the terminal and chart fill the screen between its margins while the chart draws`, async ({
      browser,
      baseURL,
    }) => {
      const isPhone = label !== "a desktop";
      const context = await browser.newContext({
        baseURL,
        viewport: { width, height },
        isMobile: isPhone,
        hasTouch: isPhone,
        reducedMotion: "no-preference",
      });
      const page = await context.newPage();
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute(
        "data-intro",
        "chart",
        { timeout: 12_000 },
      );
      // The terminal glides into place over 450ms (globals.css).
      await page.waitForTimeout(1_000);

      const l = await page.evaluate(() => {
        const box = (selector: string) =>
          document.querySelector(selector)!.getBoundingClientRect();
        return {
          terminalTop: box("[data-terminal]").top,
          terminalBottom: box("[data-terminal]").bottom,
          chartTop: box("[data-intro-chart] figure > p").top,
          chartBottom: box("[data-intro-chart] figure").bottom,
          screen: window.innerHeight,
        };
      });
      // Top and bottom margins: 15% of the screen's height, 8% on short screens (introLayout.ts).
      const margin = l.screen * (l.screen <= 500 ? 0.08 : 0.15);
      expect(l.terminalTop).toBeCloseTo(margin, 0);
      expect(l.terminalBottom).toBeLessThanOrEqual(l.chartTop);
      expect(l.chartBottom).toBeCloseTo(l.screen - margin, 0);
      await context.close();
    });
  }

  test("on a phone, the stars leave the intro's chart where it was drawn and glide down into their box", async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({
      baseURL,
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "no-preference",
    });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-intro", "chart", {
      timeout: 12_000,
    });
    await page.waitForFunction(
      () => document.documentElement.dataset.intro === "done",
      null,
      { polling: "raf", timeout: 12_000 },
    );

    // Painted canvas pixels above the stars' box (the top of the chart's slot).
    const starsAboveBox = () =>
      page.evaluate(() => {
        const canvas = document.querySelector<HTMLCanvasElement>(
          "[data-opening] canvas",
        )!;
        const ratio = canvas.width / canvas.clientWidth;
        const section = canvas.getBoundingClientRect();
        const slot = document
          .querySelector("[data-intro-chart]")!
          .getBoundingClientRect();
        const rows = Math.floor((slot.top - section.top - 12) * ratio);
        const data = canvas
          .getContext("2d")!
          .getImageData(0, 0, canvas.width, rows).data;
        let painted = 0;
        for (let i = 3; i < data.length; i += 4) if (data[i] > 0) painted++;
        return painted;
      });

    // Within the first part of the 900ms glide.
    await expect
      .poll(starsAboveBox, { timeout: 600, intervals: [50] })
      .toBeGreaterThan(0);
    await page.waitForTimeout(2_000);
    expect(await starsAboveBox()).toBe(0);
    await context.close();
  });

  test("on a phone, the break never flickers: no blank frame, no jump", async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({
      baseURL,
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "no-preference",
    });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-intro", "chart", {
      timeout: 12_000,
    });

    // Every frame from the break to 1s after: painted pixels and the stars' average height.
    const frames = await page.evaluate(
      () =>
        new Promise<{ painted: number; y: number }[]>((done) => {
          const canvas = document.querySelector<HTMLCanvasElement>(
            "[data-opening] canvas",
          )!;
          const ctx = canvas.getContext("2d")!;
          const out: { painted: number; y: number }[] = [];
          let breakAt: number | null = null;
          const step = (now: number) => {
            if (document.documentElement.dataset.intro === "done") {
              breakAt ??= now;
              const data = ctx.getImageData(
                0,
                0,
                canvas.width,
                canvas.height,
              ).data;
              let painted = 0;
              let ySum = 0;
              for (let i = 3; i < data.length; i += 64) {
                if (data[i] === 0) continue;
                painted++;
                ySum += Math.floor((i >> 2) / canvas.width);
              }
              const ratio = canvas.width / canvas.clientWidth;
              out.push({ painted, y: painted ? ySum / painted / ratio : 0 });
              if (now - breakAt > 1_000) return done(out);
            }
            requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }),
    );

    expect(frames.filter((f) => f.painted === 0)).toEqual([]);
    const steps = frames.slice(1).map((f, i) => Math.abs(f.y - frames[i].y));
    expect(Math.max(...steps)).toBeLessThan(20);
    await context.close();
  });

  test("sizes the canvas to whole device pixels, rounded, on a fractional pixel ratio", async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({
      baseURL,
      viewport: { width: 391, height: 845 },
      deviceScaleFactor: 1.5,
      reducedMotion: "no-preference",
    });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-intro", "chart", {
      timeout: 12_000,
    });

    // How far the canvas's pixels are from the section's size times 1.5, rounded; retried until the page sizes it.
    const offBy = () =>
      page
        .locator("[data-opening] canvas")
        .evaluate((canvas: HTMLCanvasElement) => {
          const section = canvas.closest("[data-opening]")!;
          return [
            canvas.width - Math.round(section.clientWidth * 1.5),
            canvas.height - Math.round(section.clientHeight * 1.5),
          ];
        });

    await expect.poll(offBy).toEqual([0, 0]);
    await context.close();
  });

  test("narrowing the window while the stars gather keeps the loop running", async ({
    page,
  }) => {
    test.setTimeout(60_000);
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-intro", "done", {
      timeout: 15_000,
    });

    // Partway through the gather: 10s of stars, then 1.5s gathering. Fewer stars fit the narrower width.
    await page.waitForTimeout(10_600);
    await page.setViewportSize({ width: 390, height: 844 });

    await expect(page.locator("[data-opening]")).toHaveAttribute(
      "data-field",
      "chart",
      { timeout: 5_000 },
    );
    expect(errors).toEqual([]);
  });

  test("on a phone, the loop's chart lands on the chart's own place", async ({
    page,
  }) => {
    // Real time: the chart drops back from its lift with a CSS transition.
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-intro", "done", {
      timeout: 15_000,
    });
    // 10s of stars, 1.5s gathering, then the chart hold.
    await expect(page.locator("[data-opening]")).toHaveAttribute(
      "data-field",
      "chart",
      { timeout: 15_000 },
    );

    // Share of the chart's dots that the canvas has painted over.
    const covered = await page.evaluate(() => {
      const canvas = document.querySelector<HTMLCanvasElement>(
        "[data-opening] canvas",
      )!;
      const ctx = canvas.getContext("2d")!;
      const box = canvas.getBoundingClientRect();
      const ratio = canvas.width / box.width;
      const dots = [
        ...document.querySelectorAll("[data-intro-chart] svg line"),
      ];
      const painted = dots.filter((dot) => {
        const r = dot.getBoundingClientRect();
        const x = Math.round((r.left + r.width / 2 - box.left) * ratio);
        const y = Math.round((r.top + r.height / 2 - box.top) * ratio);
        return ctx.getImageData(x, y, 1, 1).data[3] > 0;
      });
      return painted.length / dots.length;
    });
    expect(covered).toBeGreaterThan(0.8);
  });

  test("coming back from the case study, the hero already shows drifting stars, not the chart and burst", async ({
    page,
  }) => {
    await page.goto("/projects/headache-weather");
    await page.getByRole("link", { name: /back to projects/i }).click();
    await page.waitForURL(/#projects$/);
    await page.evaluate(() => window.scrollTo(0, 0));

    await expect(page.locator("html")).toHaveAttribute("data-intro", "done");
    await expect(page.locator("[data-opening]")).not.toHaveAttribute(
      "data-field",
      "chart",
    );
    await expect.poll(() => opacity(page, "[data-intro-chart]")).toBe("0");
  });

  test("skips to the hero from the Skip button", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Skip intro" }).click();

    await expect(page.locator("html")).toHaveAttribute("data-intro", "done");
    await expect.poll(() => opacity(page, "h1")).toBe("1");
  });

  test("skips to the hero on any key", async ({ page }) => {
    await page.goto("/");

    await skipIntro(page);

    await expect.poll(() => opacity(page, "h1")).toBe("1");
  });

  test("skips to the hero on a click where the hidden header is", async ({
    page,
  }) => {
    await page.goto("/");
    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-intro", PLAYING);
    const box = await page
      .getByRole("link", { name: "Projects" })
      .boundingBox();

    await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);

    await expect(html).toHaveAttribute("data-intro", "done");
  });

  test("never shows the result table while the query types", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const seen: number[] = [];
      Object.assign(window, { tableSeen: seen });
      const tick = () => {
        const html = document.documentElement;
        const terminal = document.querySelector("[data-terminal]");
        const table = document.querySelector("[data-result]");
        if (terminal && table && html.dataset.intro === "typing") {
          const shown =
            Number(getComputedStyle(terminal).opacity) *
            Number(getComputedStyle(table).opacity);
          seen.push(shown);
        }
        if (!/^(result|chart|done)$/.test(html.dataset.intro ?? ""))
          requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    await page.goto("/");
    // "result" lasts only 650ms, so any later stage counts.
    await expect(page.locator("html")).toHaveAttribute(
      "data-intro",
      /^(result|chart|done)$/,
      { timeout: 20_000 },
    );

    const seen = await page.evaluate(
      () => (window as unknown as { tableSeen: number[] }).tableSeen,
    );
    expect(seen.length).toBeGreaterThan(10);
    expect(Math.max(...seen)).toBe(0);
  });

  test("never shifts the layout while it plays", async ({ page }) => {
    test.slow();
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-intro", "done", {
      timeout: 20_000,
    });
    // The chart goes back to its slot after the intro: that move must not count either.
    await expect(
      page.locator("[data-intro-chart] > figure"),
    ).not.toHaveAttribute("data-lifted");

    const shift = await page.evaluate(
      () =>
        new Promise<number>((done) => {
          let total = 0;
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries())
              total += (entry as PerformanceEntry & { value: number }).value;
          }).observe({ type: "layout-shift", buffered: true });
          setTimeout(() => done(total), 100);
        }),
    );
    expect(shift).toBeLessThan(0.01);
  });

  test("shows the finished hero at once when the system asks for reduced motion", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    await expect(page.locator("html")).not.toHaveAttribute("data-intro");
    expect(await opacity(page, "h1")).toBe("1");
    await expect(page.locator('[data-row="shown"]')).toHaveCount(3);
    await expect(page.getByRole("button", { name: "Skip intro" })).toHaveCount(
      0,
    );
  });

  test("shows the finished hero without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      reducedMotion: "no-preference",
    });
    const page = await context.newPage();
    await page.goto("/");

    await expect(page.locator("html")).not.toHaveAttribute("data-intro");
    expect(await opacity(page, "h1")).toBe("1");
    await context.close();
  });

  test("shows everything after 12 seconds if the intro never starts", async ({
    page,
  }) => {
    test.slow();
    // Blocks the site's code only; the CSS lives in the same folder.
    await page.route(/\/_next\/static\/chunks\/.*\.js$/, (route) =>
      route.abort(),
    );
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-intro", "pending");
    expect(await opacity(page, "h1")).toBe("0");

    await expect.poll(() => opacity(page, "h1"), { timeout: 15_000 }).toBe("1");
    await expect.poll(() => opacity(page, "body > header")).toBe("1");
    expect(
      await page
        .locator("body > header")
        .evaluate((el) => getComputedStyle(el).pointerEvents),
    ).toBe("auto");
    // Under half a pixel: the animation can end on a rounding error.
    await expect
      .poll(() =>
        page.locator("h1").evaluate((el) =>
          Math.max(
            0,
            ...getComputedStyle(el)
              .translate.split(" ")
              .map((part) => Math.abs(parseFloat(part)) || 0),
          ),
        ),
      )
      .toBeLessThan(0.5);
  });

  test("has no detectable accessibility problems once the intro ends", async ({
    page,
  }) => {
    await page.goto("/");
    await skipIntro(page);
    await expect.poll(() => opacity(page, "h1")).toBe("1");

    const results = await new AxeBuilder({ page })
      .withTags(WCAG_TAGS)
      .analyze();

    expect(results.violations).toEqual([]);
  });
});

test.describe("Motion switch", () => {
  test.use({ reducedMotion: "no-preference" });

  const canvasImage = (page: Page) =>
    page
      .locator("[data-opening] canvas")
      .evaluate((c) => (c as HTMLCanvasElement).toDataURL());

  test("freezes the point field and the cursor, and is remembered", async ({
    page,
  }) => {
    await page.goto("/");
    await skipIntro(page);
    const toggle = page.getByRole("switch", { name: /motion/i });

    await toggle.click();

    await expect(toggle).toHaveAttribute("aria-checked", "false");
    const before = await canvasImage(page);
    await page.waitForTimeout(500);
    expect(await canvasImage(page)).toBe(before);
    expect(
      await page
        .locator("[data-cursor]")
        .evaluate((el) => getComputedStyle(el).animationName),
    ).toBe("none");

    await page.reload();

    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expect(page.locator("html")).not.toHaveAttribute("data-intro", /.*/);
    await expect(toggle).toHaveAttribute("aria-checked", "false");

    const still = await canvasImage(page);
    await toggle.click();

    await expect(page.locator("html")).toHaveAttribute("data-intro", "done");
    await expect.poll(() => canvasImage(page)).not.toBe(still);
  });

  test("turning motion off during the intro ends it", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-intro", PLAYING);

    await page
      .getByRole("switch", { name: /motion/i })
      .evaluate((el) => (el as HTMLButtonElement).click());

    await expect(page.locator("html")).toHaveAttribute("data-intro", "done");
  });
});

test("hides the motion switch when the system already reduces motion", async ({
  page,
}) => {
  await page.goto("/");

  await expect(page.getByRole("switch", { name: /motion/i })).toBeHidden();
});
