import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";

import { EmailLink } from "./EmailLink";

describe("EmailLink", () => {
  test("keeps the address out of the server HTML", () => {
    const html = renderToString(
      <EmailLink user="hello" domain="example.com" />,
    );

    expect(html).not.toContain("hello@example.com");
    expect(html).not.toContain("mailto:");
    expect(html).toContain("Email");
  });

  test("spells the address out for visitors without JavaScript", () => {
    const html = renderToString(
      <EmailLink user="hello" domain="example.com" />,
    );

    expect(html).toMatch(/<noscript>.*hello \[at\] example\.com.*<\/noscript>/);
  });

  test("shows the address and mails it once in the browser", () => {
    render(<EmailLink user="hello" domain="example.com" />);

    const link = screen.getByRole("link", { name: "hello@example.com" });
    expect(link.getAttribute("href")).toBe("mailto:hello@example.com");
  });
});
