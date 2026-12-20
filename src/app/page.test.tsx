import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";

import Home from "./page";

describe("Home page", () => {
  test("has a main landmark so screen readers can skip to the content", () => {
    render(<Home />);

    // getByRole throws (failing the test) if there is no <main>.
    expect(screen.getByRole("main")).toBeDefined();
  });

  test("has exactly one top-level heading", () => {
    render(<Home />);

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });
});
