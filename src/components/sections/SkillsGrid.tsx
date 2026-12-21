import type { SkillGroup } from "@/content/skills";

import { CHIP, LABEL, TILE, revealStep } from "./PageSection";

const SPANS = [
  "sm:col-span-4",
  "sm:col-span-2",
  "sm:col-span-3",
  "sm:col-span-3",
] as const;

interface SkillsGridProps {
  groups: readonly SkillGroup[];
}

export function SkillsGrid({ groups }: SkillsGridProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-6">
      {groups.map((group, index) => {
        const labelId = `skill-group-${index}`;
        return (
          <div
            key={group.name}
            className={`${TILE} ${SPANS[index % SPANS.length]}`}
            // Spans pair up to 6 columns, so odd tiles end a row.
            style={revealStep(index % 2 === 1 ? 1 : 0)}
          >
            <p id={labelId} className={LABEL}>
              {group.name}
            </p>
            <ul aria-labelledby={labelId} className="mt-3 flex flex-wrap gap-2">
              {group.skills.map((skill) => (
                <li key={skill} className={CHIP}>
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
