import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";

import NotFound from "./not-found";

describe("Not found page", () => {
  test("says the page doesn't exist and links home", () => {
    render(<NotFound />);

    expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(
      /not found/i,
    );
    expect(
      screen.getByRole("link", { name: /home/i }).getAttribute("href"),
    ).toBe("/");
  });
});
