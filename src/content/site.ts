export const SITE = {
  name: "Matt Mister",
  tagline: "Data analyst building toward analytics and software engineering.",
  location: "Maryland, US · remote",
  links: {
    github: "https://github.com/m-mstr",
    linkedin: "https://www.linkedin.com/in/mattmister",
    source: "https://github.com/m-mstr/portfolio",
    // Served from public/. The file is added at deploy.
    resume: "/Matt-Mister-Resume.pdf",
  },
} as const;

export type SectionId = "projects" | "experience" | "skills" | "contact";

export interface Section {
  readonly id: SectionId;
  /** Also the menu label. */
  readonly label: string;
}

// In page order; the header menu and the page both use this list.
export const SECTIONS: readonly Section[] = [
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];
