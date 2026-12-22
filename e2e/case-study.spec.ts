import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

test.describe("Headache & weather case study", () => {
  test("opens from the project tile on the home page", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("link", { name: /case study/i }).click();

    await expect(page).toHaveURL(/\/projects\/headache-weather$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Headache & Weather Trigger Tracker",
    );
  });

  test("plays the diagram once it scrolls into view", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/projects/headache-weather");
    const figure = page.getByRole("figure", { name: /pipeline/i });
    const lastStageOpacity = () =>
      page
        .locator("[data-stage]")
        .last()
        .evaluate((el) => getComputedStyle(el).opacity);
    // Retried: the page can become interactive a moment after it loads.
    await expect.poll(lastStageOpacity).toBe("0");

    await figure.scrollIntoViewIfNeeded();

    await expect(figure).toHaveAttribute("data-diagram", "shown");
    await expect.poll(lastStageOpacity).toBe("1");
  });

  test("on a phone held sideways, plays the diagram once its top is 15% up the screen", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.setViewportSize({ width: 844, height: 390 });
    await page.goto("/projects/headache-weather");
    const figure = page.getByRole("figure", { name: /pipeline/i });
    const top = await figure.evaluate(
      (el) => el.getBoundingClientRect().top + window.scrollY,
    );

    await page.evaluate((y) => window.scrollTo(0, y - innerHeight * 0.9), top);
    await page.waitForTimeout(300);
    await expect(figure).toHaveAttribute("data-diagram", "waiting");

    await page.evaluate((y) => window.scrollTo(0, y - innerHeight * 0.8), top);
    await expect(figure).toHaveAttribute("data-diagram", "shown");
  });

  for (const colorScheme of ["light", "dark"] as const) {
    test(`has no detectable accessibility problems in ${colorScheme} mode`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto("/projects/headache-weather");

      const results = await new AxeBuilder({ page })
        .withTags(WCAG_TAGS)
        .analyze();

      expect(results.violations).toEqual([]);
    });
  }
});
