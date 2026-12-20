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

export interface Section {
  /** The section's HTML id, used in links like "/#projects". */
  readonly id: string;
  /** The section heading, also used as its menu label. */
  readonly label: string;
}

// Home page sections, in page order. The header menu lists exactly these,
// and the page renders each one (as a placeholder until its phase fills it
// in). Add a section here only when it is ready to appear on the page.
export const SECTIONS: readonly Section[] = [
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];
