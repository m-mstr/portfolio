// The first project is featured.
// PLACEHOLDER: real text comes later.

export interface ProjectLink {
  readonly label: string;
  readonly href: string;
}

export interface Project {
  readonly title: string;
  readonly summary: string;
  readonly details: readonly string[];
  readonly stack: readonly string[];
  readonly links: readonly ProjectLink[];
}

export const PROJECTS: readonly Project[] = [
  {
    title: "Placeholder project one",
    summary:
      "Placeholder summary: one sentence on what this project is and who it is for.",
    details: [
      "Placeholder detail: a short point about what was built.",
      "Placeholder detail: a longer point about how it was built, to show how the tile handles text that wraps over more than one line.",
      "Placeholder detail: a point about the result.",
    ],
    stack: ["Tool one", "Tool two", "Tool three", "Tool four"],
    links: [],
  },
  {
    title: "Placeholder project two, with a longer title",
    summary: "Placeholder summary: one sentence on what this project is.",
    details: [
      "Placeholder detail: a short point.",
      "Placeholder detail: another short point.",
    ],
    stack: ["Tool one", "Tool two", "Tool three"],
    links: [{ label: "Placeholder link", href: "https://github.com/m-mstr" }],
  },
  {
    title: "Placeholder project three",
    summary: "Placeholder summary: one short sentence.",
    details: ["Placeholder detail: a single short point."],
    stack: ["Tool one", "Tool two"],
    links: [{ label: "Placeholder link", href: "https://github.com/m-mstr" }],
  },
];
