import { render, screen, within } from "@testing-library/react";
import { describe, expect, test } from "vitest";

import { OPENING } from "@/content/opening";
import { SITE } from "@/content/site";

import { Opening } from "./Opening";

describe("Opening", () => {
  test("shows the name as the page's top-level heading", () => {
    render(<Opening />);

    const heading = screen.getByRole("heading", { level: 1 });

    expect(heading.textContent).toBe(SITE.name);
  });

  test("shows the location and the positioning line with its highlight", () => {
    render(<Opening />);

    expect(screen.getByText(SITE.location)).toBeDefined();
    const highlight = screen.getByText(OPENING.highlight);
    expect(highlight.tagName).toBe("MARK");
    expect(highlight.parentElement!.textContent).toBe(SITE.tagline);
  });

  test("offers a jump to the projects", () => {
    render(<Opening />);

    const work = screen.getByRole("link", { name: "See my work ↓" });

    expect(work.getAttribute("href")).toBe("/#projects");
  });

  test("shows the query and its one-row result", () => {
    render(<Opening />);

    // Exact match: the default collapses the query's line break.
    expect(
      screen.getByText(OPENING.query, { normalizer: (text) => text }),
    ).toBeDefined();
    const result = screen.getByRole("table", { name: "Query result" });
    const cells = within(result).getAllByRole("cell");
    expect(cells.map((cell) => cell.textContent)).toEqual([
      SITE.name,
      OPENING.result.role,
      OPENING.result.focus,
    ]);
  });

  test("draws the chart as a labelled image with its labels", () => {
    render(<Opening />);

    expect(
      screen.getByRole("img", { name: OPENING.chart.description }),
    ).toBeDefined();
    for (const label of [
      OPENING.chart.startLabel,
      OPENING.chart.endLabel,
      OPENING.chart.caption,
    ]) {
      expect(screen.getByText(label)).toBeDefined();
    }
  });

  test("offers the resume next to the work", () => {
    render(<Opening />);

    const resume = screen.getByRole("link", { name: /resume/i });

    expect(resume.getAttribute("href")).toBe(SITE.links.resume);
  });
});
