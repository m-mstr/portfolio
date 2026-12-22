import { render, screen, within } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";

import type { Project } from "@/content/projects";

import { ProjectsGrid } from "./ProjectsGrid";

const PROJECTS: Project[] = [
  {
    title: "First project",
    featured: true,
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

  test("marks only the projects flagged as featured, wherever they are", () => {
    const second = { ...PROJECTS[1], featured: true };
    render(<ProjectsGrid projects={[PROJECTS[1], second, PROJECTS[0]]} />);

    const tiles = screen.getAllByRole("article");
    expect(within(tiles[0]).queryByText("Featured")).toBeNull();
    expect(within(tiles[1]).getByText("Featured")).toBeTruthy();
    expect(within(tiles[2]).getByText("Featured")).toBeTruthy();
  });

  test("puts everything but the details beside them, in its own column", () => {
    render(
      <ProjectsGrid
        projects={[{ ...PROJECTS[1], next: "Adding scheduled runs." }]}
      />,
    );

    const [side, details] = [...screen.getByRole("article").children];
    within(side as HTMLElement).getByRole("heading", {
      name: "Second project",
    });
    within(side as HTMLElement).getByRole("list", { name: "Tools" });
    within(side as HTMLElement).getByRole("link", { name: /Source/ });
    within(side as HTMLElement).getByText("Adding scheduled runs.");
    expect(within(details as HTMLElement).getByText("A detail.")).toBeTruthy();
    expect(within(details as HTMLElement).queryByRole("heading")).toBeNull();
  });

  test("lists each project's summary, details and tools", () => {
    render(<ProjectsGrid projects={PROJECTS} />);

    const first = screen.getAllByRole("article")[0];
    expect(within(first).getByText("What the first project is.")).toBeTruthy();
    expect(within(first).getByText("Built another thing.")).toBeTruthy();
    const tools = within(first).getByRole("list", { name: "Tools" });
    expect(within(tools).getAllByRole("listitem")).toHaveLength(2);
  });

  test("gives every tile the same layout and its own reveal", () => {
    render(<ProjectsGrid projects={PROJECTS} />);

    const tiles = screen.getAllByRole("article");
    for (const tile of tiles) {
      expect(tile.classList.contains("reveal")).toBe(true);
      expect(tile.className).toContain("md:grid-cols-[2fr_3fr]");
    }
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

  test("shows a project's next step only when it has one", () => {
    render(
      <ProjectsGrid
        projects={[
          { ...PROJECTS[0], next: "Adding scheduled runs." },
          PROJECTS[1],
        ]}
      />,
    );

    const [first, second] = screen.getAllByRole("article");
    expect(within(first).getByText("Adding scheduled runs.")).toBeTruthy();
    expect(within(second).queryByText(/next/i)).toBeNull();
  });

  test("names each link after its project, so two Source links differ", () => {
    const both = PROJECTS.map((project) => ({
      ...project,
      links: [
        { label: "Source", href: `https://example.com/${project.title}` },
      ],
    }));
    render(<ProjectsGrid projects={both} />);

    const names = screen
      .getAllByRole("link", { name: /source/i })
      .map((link) => link.textContent);

    expect(names).toEqual([
      "Source, First project →",
      "Source, Second project →",
    ]);
  });
});
