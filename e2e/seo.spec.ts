import { expect, test } from "@playwright/test";

test.describe("Search and sharing", () => {
  test("the home page has its title, preview image and structured data", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page).toHaveTitle(
      "Matt Mister: Data Insights and Reporting Specialist",
    );
    for (const selector of [
      'meta[name="description"]',
      'meta[property="og:description"]',
    ]) {
      await expect(page.locator(selector)).toHaveAttribute(
        "content",
        "Data analyst building toward analytics and software engineering. I automate reporting at work and build data pipelines on the side. Maryland, US (remote).",
      );
    }
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      /opengraph-image/,
    );
    const jsonLd = await page
      .locator('script[type="application/ld+json"]')
      .textContent();
    expect(JSON.parse(jsonLd ?? "{}")["@type"]).toBe("Person");
  });

  test("the case study has its own title and preview", async ({ page }) => {
    await page.goto("/projects/headache-weather");

    await expect(page).toHaveTitle(
      "Headache & Weather Trigger Tracker | Matt Mister",
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      "Headache & Weather Trigger Tracker | Matt Mister",
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      /projects\/headache-weather\/opengraph-image/,
    );
  });

  test("serves the icons", async ({ page, request }) => {
    await page.goto("/");

    for (const selector of [
      'link[rel="icon"][type="image/svg+xml"]',
      'link[rel="apple-touch-icon"]',
    ]) {
      const href = await page.locator(selector).getAttribute("href");
      expect((await request.get(href ?? "")).ok()).toBe(true);
    }
    expect((await request.get("/favicon.ico")).ok()).toBe(true);
  });

  test("serves the sitemap and robots file", async ({ request }) => {
    expect(await (await request.get("/sitemap.xml")).text()).toContain(
      "/projects/headache-weather",
    );
    expect(await (await request.get("/robots.txt")).text()).toContain(
      "Sitemap:",
    );
  });
});
