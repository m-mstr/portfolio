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
});
