import { render, screen, within } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";

import type { Project } from "@/content/projects";

import { ProjectsGrid } from "./ProjectsGrid";

const PROJECTS: Project[] = [
  {
    title: "First project",
    summary: "What the first project is.",
    details: ["Built one thing.", "Built another thing."],
    stack: ["Tool A", "Tool B"],
    links: [],
  },
  {
    title: "Second project",
    summary: "What the second project is.",
    details: ["A detail."],
    stack: ["Tool C"],
    links: [{ label: "Source", href: "https://example.com/second" }],
  },
];

describe("ProjectsGrid", () => {
  test("shows every project even when two share a title", () => {
    const logError = vi.spyOn(console, "error").mockImplementation(() => {});

    render(<ProjectsGrid projects={[...PROJECTS, PROJECTS[1]]} />);

    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(3);
    expect(logError).not.toHaveBeenCalled();
    logError.mockRestore();
  });

  test("shows every project as its own titled tile", () => {
    render(<ProjectsGrid projects={PROJECTS} />);

    const titles = screen.getAllByRole("heading", { level: 3 });
    expect(titles.map((title) => title.textContent)).toEqual([
      "First project",
      "Second project",
    ]);
    expect(screen.getAllByRole("article")).toHaveLength(2);
  });

  test("marks only the first project as featured", () => {
    render(<ProjectsGrid projects={PROJECTS} />);

    const [first, second] = screen.getAllByRole("article");
    expect(within(first).getByText("Featured")).toBeTruthy();
    expect(within(second).queryByText("Featured")).toBeNull();
  });

  test("lists each project's summary, details and tools", () => {
    render(<ProjectsGrid projects={PROJECTS} />);

    const first = screen.getAllByRole("article")[0];
    expect(within(first).getByText("What the first project is.")).toBeTruthy();
    expect(within(first).getByText("Built another thing.")).toBeTruthy();
    const tools = within(first).getByRole("list", { name: "Tools" });
    expect(within(tools).getAllByRole("listitem")).toHaveLength(2);
  });

  test("staggers the reveal of the second tile in each row", () => {
    const third = { ...PROJECTS[1], title: "Third project" };
    render(<ProjectsGrid projects={[...PROJECTS, third]} />);

    const tiles = screen.getAllByRole("article");
    expect(tiles.every((tile) => tile.classList.contains("reveal"))).toBe(true);
    expect(
      tiles.map((tile) => tile.style.getPropertyValue("--reveal-step")),
    ).toEqual(["0", "0", "1"]);
  });

  test("links to each project's pages", () => {
    render(<ProjectsGrid projects={PROJECTS} />);

    const second = screen.getAllByRole("article")[1];
    const link = within(second).getByRole("link", { name: /Source/ });
    expect(link.getAttribute("href")).toBe("https://example.com/second");
  });

  test("gives featured tools only the highlight colors", () => {
    render(<ProjectsGrid projects={PROJECTS} />);

    const featured = screen.getAllByRole("article")[0];
    const tools = within(featured).getByRole("list", { name: "Tools" });
    for (const tool of within(tools).getAllByRole("listitem")) {
      expect(tool.className).toContain("border-highlight");
      expect(tool.className).not.toMatch(/border-line|text-ink/);
    }
  });
});
