import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";

import { SITE } from "@/content/site";

import { SiteFooter } from "./SiteFooter";

describe("SiteFooter", () => {
  test("shows a copyright line with the given year and name", () => {
    render(<SiteFooter year={2031} />);

    expect(screen.getByText(`© 2031 ${SITE.name}`)).toBeDefined();
  });

  test("links to GitHub, LinkedIn and this site's source code", () => {
    render(<SiteFooter year={2031} />);

    const hrefs = ["GitHub", "LinkedIn", "Source"].map((name) =>
      screen.getByRole("link", { name }).getAttribute("href"),
    );

    expect(hrefs).toEqual([
      SITE.links.github,
      SITE.links.linkedin,
      SITE.links.source,
    ]);
  });
});
