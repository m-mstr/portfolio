import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";

import { SITE } from "@/content/site";

import { ContactPanel } from "./ContactPanel";

describe("ContactPanel", () => {
  test("shows its heading and message", () => {
    render(<ContactPanel heading="Say hello" message="How to reach me." />);

    expect(
      screen.getByRole("heading", { level: 3, name: "Say hello" }),
    ).toBeTruthy();
    expect(screen.getByText("How to reach me.")).toBeTruthy();
  });

  test("links to GitHub and LinkedIn", () => {
    render(<ContactPanel heading="Say hello" message="How to reach me." />);

    expect(
      screen.getByRole("link", { name: "GitHub" }).getAttribute("href"),
    ).toBe(SITE.links.github);
    expect(
      screen.getByRole("link", { name: "LinkedIn" }).getAttribute("href"),
    ).toBe(SITE.links.linkedin);
  });

  test("shows no email address (one gets chosen at deploy)", () => {
    const { container } = render(
      <ContactPanel heading="Say hello" message="How to reach me." />,
    );

    expect(container.innerHTML).not.toMatch(/@|mailto:/);
  });
});
