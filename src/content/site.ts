// Public facts about the site owner, in one place so every page and
// component shows the same thing.
export const SITE = {
  name: "Matt Mister",
  tagline: "Data analyst building toward data and software engineering.",
  links: {
    github: "https://github.com/m-mstr",
    linkedin: "https://www.linkedin.com/in/mattmister",
    source: "https://github.com/m-mstr/portfolio",
  },
} as const;

export type SectionId = "projects" | "experience" | "skills" | "contact";

export interface Section {
  /** The section's HTML id, used in links like "/#projects". */
  readonly id: SectionId;
  /** The section heading, also used as its menu label. */
  readonly label: string;
}

// In page order; the header menu and the page both use this list.
export const SECTIONS: readonly Section[] = [
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];
