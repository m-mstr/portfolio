import type { Job } from "@/content/experience";
import { formatRange } from "@/lib/dates";

import { LABEL, TILE } from "./PageSection";

interface ExperienceListProps {
  jobs: readonly Job[];
}

export function ExperienceList({ jobs }: ExperienceListProps) {
  return (
    <div className="grid gap-4">
      {jobs.map((job, jobIndex) => (
        <article
          key={jobIndex}
          className={`${TILE} grid gap-6 md:grid-cols-[14rem_1fr]`}
        >
          <div className="flex flex-col gap-1">
            <h3 className="text-lg font-semibold text-ink">
              {job.organization}
            </h3>
            {job.note && <p className={LABEL}>{job.note}</p>}
          </div>

          <ol>
            {job.roles.map((role, index) => {
              const isLast = index === job.roles.length - 1;
              return (
                <li
                  key={`${role.start}-${role.title}`}
                  className={`relative pl-6 ${isLast ? "" : "pb-6"}`}
                >
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 left-0 size-2.5 rounded-full bg-accent"
                  />
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className="absolute top-5 bottom-0 left-1 w-0.5 bg-line"
                    />
                  )}
                  <h4 className="font-semibold text-ink">{role.title}</h4>
                  <p className="font-mono text-xs text-muted">
                    {formatRange(role.start, role.end)}
                  </p>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-muted marker:text-line">
                    {role.points.map((point, i) => (
                      <li key={i}>{point}</li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ol>
        </article>
      ))}
    </div>
  );
}
