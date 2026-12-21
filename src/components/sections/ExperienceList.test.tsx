import { render, screen, within } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";

import type { Job } from "@/content/experience";

import { ExperienceList } from "./ExperienceList";

const JOBS: Job[] = [
  {
    organization: "Company One",
    roles: [
      {
        title: "Senior role",
        start: "2025-12",
        end: null,
        points: ["Did the senior work."],
      },
      {
        title: "Junior role",
        start: "2025-06",
        end: "2025-12",
        points: ["Did the junior work."],
      },
    ],
  },
  {
    organization: "Company Two",
    note: "Volunteer",
    roles: [
      { title: "Only role", start: "2026-05", end: null, points: ["Work."] },
    ],
  },
];

describe("ExperienceList", () => {
  test("shows each organization with its roles underneath", () => {
    render(<ExperienceList jobs={JOBS} />);

    const orgs = screen.getAllByRole("heading", { level: 3 });
    expect(orgs.map((org) => org.textContent)).toEqual([
      "Company One",
      "Company Two",
    ]);
    const first = screen.getAllByRole("article")[0];
    const roles = within(first).getAllByRole("heading", { level: 4 });
    expect(roles.map((role) => role.textContent)).toEqual([
      "Senior role",
      "Junior role",
    ]);
  });

  test("shows readable date ranges, with current roles as present", () => {
    render(<ExperienceList jobs={JOBS} />);

    expect(screen.getByText("Dec 2025 – present")).toBeTruthy();
    expect(screen.getByText("Jun 2025 – Dec 2025")).toBeTruthy();
  });

  test("shows an organization's note, like Volunteer", () => {
    render(<ExperienceList jobs={JOBS} />);

    const second = screen.getAllByRole("article")[1];
    expect(within(second).getByText("Volunteer")).toBeTruthy();
  });

  test("lists each role's points", () => {
    render(<ExperienceList jobs={JOBS} />);

    expect(screen.getByText("Did the junior work.")).toBeTruthy();
  });

  test("shows every role and point even when their text repeats", () => {
    const logError = vi.spyOn(console, "error").mockImplementation(() => {});
    const role = {
      title: "Intern",
      end: "2024-08",
      points: ["Same point.", "Same point."],
    };
    render(
      <ExperienceList
        jobs={[
          {
            organization: "Company",
            roles: [
              { ...role, start: "2025-06" },
              { ...role, start: "2024-06" },
            ],
          },
        ]}
      />,
    );

    expect(screen.getAllByRole("heading", { level: 4 })).toHaveLength(2);
    expect(screen.getAllByText("Same point.")).toHaveLength(4);
    expect(logError).not.toHaveBeenCalled();
    logError.mockRestore();
  });
});
