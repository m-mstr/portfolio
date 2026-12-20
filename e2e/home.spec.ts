import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// The accessibility standard this site targets: WCAG 2.2, levels A and AA.
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

// "#0369a1" -> "rgb(3, 105, 161)", the format browsers report colors in.
function hexToRgb(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${r}, ${g}, ${b})`;
}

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

  // The approved palette: what the page body renders (rgb) and every color
  // token as written in globals.css (hex).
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
          // Let the browser resolve each token to rgb(), so spelling
          // differences (#fff vs #ffffff) can't fail the test.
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
