import type { Project } from "@/content/projects";

import { CHIP, HIGHLIGHT_CHIP, LABEL, TILE } from "./PageSection";

interface ProjectsGridProps {
  projects: readonly Project[];
}

// Every project takes a full row: everything but the details on the left, details on the right.
export function ProjectsGrid({ projects }: ProjectsGridProps) {
  return (
    <div className="grid gap-4">
      {projects.map((project, index) => {
        const isFeatured = project.featured === true;

        return (
          <article
            key={index}
            className={`${TILE} flex flex-col gap-6 md:grid md:grid-cols-[2fr_3fr] md:gap-8`}
          >
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-3">
                {isFeatured && <p className={LABEL}>Featured</p>}
                <h3 className="text-2xl font-semibold text-ink max-sm:text-xl">
                  {project.title}
                </h3>
                <p className="text-muted">{project.summary}</p>
              </div>
              <ul aria-label="Tools" className="flex flex-wrap gap-2">
                {project.stack.map((tool, i) => (
                  <li key={i} className={isFeatured ? HIGHLIGHT_CHIP : CHIP}>
                    {tool}
                  </li>
                ))}
              </ul>
              {project.links.length > 0 && (
                <p className="flex flex-wrap gap-x-5 gap-y-1">
                  {project.links.map((link, i) => (
                    <a
                      key={i}
                      href={link.href}
                      className="rounded-sm font-semibold text-accent underline-offset-4 hover:underline"
                    >
                      {link.label}
                      <span className="sr-only">, {project.title}</span>{" "}
                      <span aria-hidden="true">→</span>
                    </a>
                  ))}
                </p>
              )}
              {project.next && (
                <p className="text-muted">
                  <span className={`${LABEL} mr-2`}>Next</span>
                  {project.next}
                </p>
              )}
            </div>

            <ul className="list-disc space-y-1.5 pl-5 text-muted marker:text-line">
              {project.details.map((detail, i) => (
                <li key={i}>{detail}</li>
              ))}
            </ul>
          </article>
        );
      })}
    </div>
  );
}
