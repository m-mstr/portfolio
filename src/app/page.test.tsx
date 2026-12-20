import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";

import { SECTIONS, SITE } from "@/content/site";

import Home from "./page";

describe("Home page", () => {
  test("has exactly one top-level heading, the site owner's name", () => {
    render(<Home />);

    const headings = screen.getAllByRole("heading", { level: 1 });

    expect(headings).toHaveLength(1);
    expect(headings[0].textContent).toBe(SITE.name);
  });

  test("shows the positioning line", () => {
    render(<Home />);

    expect(screen.getByText(SITE.tagline)).toBeDefined();
  });

  test("has a labelled section for every header link to jump to", () => {
    render(<Home />);

    for (const section of SECTIONS) {
      // A <section> named by its heading is exposed as a "region".
      const region = screen.getByRole("region", { name: section.label });
      expect(region.id).toBe(section.id);
    }
  });
});
