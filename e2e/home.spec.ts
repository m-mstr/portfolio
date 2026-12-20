import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// The accessibility standard this site targets: WCAG 2.2, levels A and AA.
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

test.describe("Home page", () => {
  test("shows its main heading", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("uses the self-hosted fonts", async ({ page }) => {
    await page.goto("/");

    // Ask the browser which font files actually match each font family.
    // System fonts (like Arial) are not in document.fonts, so they count as 0.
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

    // Fail with a clear message if a font family is not set up at all.
    expect(fonts.sans, "body font family").not.toBe("");
    expect(fonts.mono, "--font-jetbrains-mono variable").not.toBe("");
    expect(fonts).toMatchObject({
      sansRegular: 1,
      sansBold: 1,
      monoRegular: 1,
      monoBold: 1,
    });
  });

  // The site follows the visitor's system theme, so check both.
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
