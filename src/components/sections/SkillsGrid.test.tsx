import { render, screen, within } from "@testing-library/react";
import { describe, expect, test } from "vitest";

import type { SkillGroup } from "@/content/skills";

import { SkillsGrid } from "./SkillsGrid";

const GROUPS: SkillGroup[] = [
  { name: "Group A", skills: ["One", "Two", "Three"] },
  { name: "Group B", skills: ["Four"] },
];

describe("SkillsGrid", () => {
  test("shows each group as a list named after the group", () => {
    render(<SkillsGrid groups={GROUPS} />);

    const groupA = screen.getByRole("list", { name: "Group A" });
    expect(
      within(groupA)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["One", "Two", "Three"]);
    expect(screen.getByRole("list", { name: "Group B" })).toBeTruthy();
  });

  test("staggers the reveal of the second tile in each row", () => {
    render(<SkillsGrid groups={GROUPS} />);

    const tiles = screen
      .getAllByRole("list")
      .map((list) => list.parentElement!);
    expect(tiles.every((tile) => tile.classList.contains("reveal"))).toBe(true);
    expect(
      tiles.map((tile) => tile.style.getPropertyValue("--reveal-step")),
    ).toEqual(["0", "1"]);
  });
});
