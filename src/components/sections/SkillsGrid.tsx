import type { SkillGroup } from "@/content/skills";

import { CHIP, CHIP_ROW, LABEL, TILE, revealStep } from "./PageSection";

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
    <div className="grid gap-5 sm:grid-cols-6">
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
            <ul aria-labelledby={labelId} className={`mt-5 ${CHIP_ROW}`}>
              {group.skills.map((skill, i) => (
                <li key={i} className={CHIP}>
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
