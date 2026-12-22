import { render, screen, within } from "@testing-library/react";
import { describe, expect, test } from "vitest";

import { SECTIONS, SITE } from "@/content/site";

import { SiteHeader } from "./SiteHeader";

describe("SiteHeader", () => {
  test("links the name back to the home page", () => {
    render(<SiteHeader />);

    const home = screen.getByRole("link", { name: SITE.name });

    expect(home.getAttribute("href")).toBe("/");
  });

  test("has a main navigation with a link to every page section", () => {
    render(<SiteHeader />);

    const nav = screen.getByRole("navigation", { name: "Main" });

    for (const section of SECTIONS) {
      const link = within(nav).getByRole("link", { name: section.label });
      // "/#id" works from any page, not only the home page.
      expect(link.getAttribute("href")).toBe(`/#${section.id}`);
    }
  });

  test("has the motion switch", () => {
    render(<SiteHeader />);

    expect(screen.getByRole("switch", { name: /motion/i })).toBeTruthy();
  });

  test("links to the GitHub and LinkedIn profiles", () => {
    render(<SiteHeader />);

    expect(
      screen.getByRole("link", { name: "GitHub" }).getAttribute("href"),
    ).toBe(SITE.links.github);
    expect(
      screen.getByRole("link", { name: "LinkedIn" }).getAttribute("href"),
    ).toBe(SITE.links.linkedin);
  });

  test("links to the resume PDF", () => {
    render(<SiteHeader />);

    const resume = screen.getByRole("link", { name: /resume/i });

    expect(resume.getAttribute("href")).toBe(SITE.links.resume);
  });
});
