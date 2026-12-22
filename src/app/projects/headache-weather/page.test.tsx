import { render, screen, within } from "@testing-library/react";
import { describe, expect, test } from "vitest";

import { CASE_STUDY } from "@/content/caseStudy";
import { HEADACHE_WEATHER } from "@/content/projects";

import CaseStudy from "./page";

describe("Headache & weather case study", () => {
  test("has one top-level heading, the project's title", () => {
    render(<CaseStudy />);

    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings.map((h) => h.textContent)).toEqual([
      HEADACHE_WEATHER.title,
    ]);
  });

  test("links back to the projects and out to the source", () => {
    render(<CaseStudy />);

    expect(
      screen
        .getByRole("link", { name: /back to projects/i })
        .getAttribute("href"),
    ).toBe("/#projects");
    expect(
      screen.getByRole("link", { name: /source/i }).getAttribute("href"),
    ).toBe("https://github.com/m-mstr/headache-weather");
  });

  test("has a labelled section for the why, architecture, decisions, testing and what's next", () => {
    render(<CaseStudy />);

    for (const name of [
      /why i built it/i,
      /architecture/i,
      /key decisions/i,
      /testing/i,
      /what's next/i,
    ]) {
      expect(screen.getByRole("region", { name })).toBeTruthy();
    }
  });

  test("shows the pipeline stages in order", () => {
    render(<CaseStudy />);

    const diagram = screen.getByRole("list", { name: /pipeline/i });
    const stages = within(diagram)
      .getAllByRole("heading", { level: 3 })
      .map((h) => h.textContent);
    expect(stages).toEqual(CASE_STUDY.stages.map((stage) => stage.name));
  });

  test("gives every decision its own tile with the choice and the reason", () => {
    render(<CaseStudy />);

    const decisions = screen.getByRole("region", { name: /key decisions/i });
    const tiles = within(decisions).getAllByRole("article");
    expect(tiles).toHaveLength(CASE_STUDY.decisions.length);
    within(tiles[0]).getByText(CASE_STUDY.decisions[0].choice);
    within(tiles[0]).getByText(CASE_STUDY.decisions[0].why);
  });

  test("tells the why in its own paragraphs", () => {
    render(<CaseStudy />);

    const why = screen.getByRole("region", { name: /why i built it/i });
    for (const paragraph of CASE_STUDY.why) {
      expect(within(why).getByText(paragraph)).toBeTruthy();
    }
  });
});
