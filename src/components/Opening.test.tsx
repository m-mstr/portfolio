import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";

import { SITE } from "@/content/site";

import { Opening } from "./Opening";

describe("Opening", () => {
  test("shows the name as the page's top-level heading", () => {
    render(<Opening />);

    const heading = screen.getByRole("heading", { level: 1 });

    expect(heading.textContent).toBe(SITE.name);
  });

  test("shows the positioning line", () => {
    render(<Opening />);

    expect(screen.getByText(SITE.tagline)).toBeDefined();
  });

  test("offers a jump to the projects and a link to GitHub", () => {
    render(<Opening />);

    const projects = screen.getByRole("link", { name: "See projects" });
    const github = screen.getByRole("link", { name: "GitHub" });

    expect(projects.getAttribute("href")).toBe("/#projects");
    expect(github.getAttribute("href")).toBe(SITE.links.github);
  });
});
