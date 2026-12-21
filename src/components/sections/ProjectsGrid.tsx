import type { Project } from "@/content/projects";

import { CHIP, LABEL, TILE, revealStep } from "./PageSection";

const SPANS = ["md:col-span-3", "md:col-span-2"] as const;

interface ProjectsGridProps {
  projects: readonly Project[];
}

export function ProjectsGrid({ projects }: ProjectsGridProps) {
  return (
    <div className="grid gap-4 md:grid-cols-5">
      {projects.map((project, index) => {
        const isFeatured = index === 0;
        const layout = isFeatured
          ? "md:col-span-5 md:grid md:grid-cols-[2fr_3fr] md:gap-8"
          : SPANS[(index - 1) % SPANS.length];
        const isRowEnd = !isFeatured && (index - 1) % 2 === 1;

        return (
          <article
            key={project.title}
            className={`${TILE} flex flex-col gap-4 ${layout}`}
            style={revealStep(isRowEnd ? 1 : 0)}
          >
            <div className="flex flex-col gap-3">
              {isFeatured && <p className={LABEL}>Featured</p>}
              <h3
                className={`font-semibold text-ink ${isFeatured ? "text-2xl" : "text-lg"}`}
              >
                {project.title}
              </h3>
              <p className="text-muted">{project.summary}</p>
            </div>

            <div className="flex flex-col gap-4">
              <ul className="list-disc space-y-1.5 pl-5 text-muted marker:text-line">
                {project.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
              <ul aria-label="Tools" className="flex flex-wrap gap-2">
                {project.stack.map((tool) => (
                  <li
                    key={tool}
                    className={
                      isFeatured
                        ? `${CHIP} border-highlight bg-highlight text-on-highlight`
                        : CHIP
                    }
                  >
                    {tool}
                  </li>
                ))}
              </ul>
              {project.links.length > 0 && (
                <p className="flex flex-wrap gap-x-5 gap-y-1">
                  {project.links.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      className="rounded-sm font-semibold text-accent underline-offset-4 hover:underline"
                    >
                      {link.label} <span aria-hidden="true">→</span>
                    </a>
                  ))}
                </p>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
