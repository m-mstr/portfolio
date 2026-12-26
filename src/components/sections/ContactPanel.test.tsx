import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";

import { SITE } from "@/content/site";

import { ContactPanel } from "./ContactPanel";

const EMAIL = { user: "hello", domain: "example.com" };

describe("ContactPanel", () => {
  test("shows its heading and message", () => {
    render(
      <ContactPanel
        heading="Say hello"
        message="How to reach me."
        email={EMAIL}
      />,
    );

    expect(
      screen.getByRole("heading", { level: 3, name: "Say hello" }),
    ).toBeTruthy();
    expect(screen.getByText("How to reach me.")).toBeTruthy();
  });

  test("links to GitHub and LinkedIn", () => {
    render(
      <ContactPanel
        heading="Say hello"
        message="How to reach me."
        email={EMAIL}
      />,
    );

    expect(
      screen.getByRole("link", { name: "GitHub" }).getAttribute("href"),
    ).toBe(SITE.links.github);
    expect(
      screen.getByRole("link", { name: "LinkedIn" }).getAttribute("href"),
    ).toBe(SITE.links.linkedin);
  });

  test("puts the email link first", () => {
    render(
      <ContactPanel
        heading="Say hello"
        message="How to reach me."
        email={EMAIL}
      />,
    );

    const first = screen.getAllByRole("link")[0];
    expect(first.getAttribute("href")).toBe("mailto:hello@example.com");
  });
});
