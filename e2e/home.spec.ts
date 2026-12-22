import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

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

  test("plays the reveal once a tile is mostly on screen, in both scroll directions", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 600 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await skipIntro(page);
    // Needs a tile shorter than the screen, with page room below to scroll it fully off the top.
    const tile = page.locator("#experience .reveal").nth(1);
    const placeTopAt = (shareOfScreen: number) =>
      tile.evaluate((element, share) => {
        const top = element.getBoundingClientRect().top + window.scrollY;
        window.scrollTo(0, top - window.innerHeight * share);
      }, shareOfScreen);

    // Two frames: the observer has delivered any change by then.
    const settle = () =>
      page.evaluate(
        () =>
          new Promise((done) =>
            requestAnimationFrame(() => requestAnimationFrame(done)),
          ),
      );

    await expect(tile).toHaveAttribute("data-reveal", "hidden");
    await placeTopAt(0.95);
    await settle();
    await expect(tile).toHaveAttribute("data-reveal", "hidden");
    await placeTopAt(0.3);
    await expect(tile).toHaveAttribute("data-reveal", "shown");
    await placeTopAt(-1);
    await expect(tile).toHaveAttribute("data-reveal", "hidden");
    await expect(tile).toHaveAttribute("data-reveal-from", "above");
    await placeTopAt(-0.4);
    await settle();
    await expect(tile).toHaveAttribute("data-reveal", "hidden");
    await placeTopAt(-0.1);
    await expect(tile).toHaveAttribute("data-reveal", "shown");
    await expect(tile).toHaveAttribute("data-reveal-from", "above");
  });

  test("reveals a tile taller than the screen once it covers most of it", async ({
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
      window.scrollTo(0, top - window.innerHeight * 0.6);
    });

    // Small wheel steps, like real scrolling, so no jump skips past the plateau.
    for (let step = 0; step < 70; step++) await page.mouse.wheel(0, 4);

    await expect(tile).toHaveAttribute("data-reveal", "shown");
  });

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

  test("coming back from the case study shows the chart for 3s, then bursts into the field", async ({
    page,
  }) => {
    await page.goto("/projects/headache-weather");
    await page.getByRole("link", { name: /back to projects/i }).click();
    await page.evaluate(() => window.scrollTo(0, 0));
    const opening = page.locator("[data-opening]");

    await expect(page.locator("html")).toHaveAttribute("data-intro", "done");
    await expect(opening).toHaveAttribute("data-field", "chart");
    await expect.poll(() => opacity(page, "[data-intro-chart]")).toBe("1");

    await expect(opening).not.toHaveAttribute("data-field", "chart", {
      timeout: 5_000,
    });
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

  test("never shifts the layout while it plays", async ({ page }) => {
    test.slow();
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-intro", "done", {
      timeout: 20_000,
    });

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
