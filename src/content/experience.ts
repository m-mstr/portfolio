// Dates are "YYYY-MM"; end null = current role.
// PLACEHOLDER: real text comes later.

export interface Role {
  readonly title: string;
  readonly start: string;
  readonly end: string | null;
  readonly points: readonly string[];
}

export interface Job {
  readonly organization: string;
  readonly note?: string;
  /** Newest first. */
  readonly roles: readonly Role[];
}

export const EXPERIENCE: readonly Job[] = [
  {
    organization: "Placeholder organization one",
    roles: [
      {
        title: "Placeholder current role title",
        start: "2025-12",
        end: null,
        points: [
          "Placeholder point: a short line about the work.",
          "Placeholder point: a longer line about the work, to show how the layout handles text that wraps over more than one line.",
          "Placeholder point: a line about a result.",
        ],
      },
      {
        title: "Placeholder earlier role title",
        start: "2025-06",
        end: "2025-12",
        points: ["Placeholder point: one short line."],
      },
    ],
  },
  {
    organization: "Placeholder organization two",
    note: "Placeholder note",
    roles: [
      {
        title: "Placeholder role title",
        start: "2026-05",
        end: null,
        points: [
          "Placeholder point: a short line.",
          "Placeholder point: another short line.",
        ],
      },
    ],
  },
];
