import type { CSSProperties, ReactNode } from "react";

import type { Section } from "@/content/site";

export const TILE = "reveal rounded-2xl border border-line bg-tile p-6";

/** 0 = left tile in a row, 1 = right (reveals later). */
export function revealStep(step: 0 | 1): CSSProperties {
  return { "--reveal-step": step } as CSSProperties;
}

export const CHIP =
  "rounded-full border border-line px-2.5 py-0.5 font-mono text-xs text-ink";

export const LABEL = "font-mono text-xs tracking-widest text-muted uppercase";

interface PageSectionProps {
  section: Section;
  number: number;
  children: ReactNode;
}

export function PageSection({ section, number, children }: PageSectionProps) {
  const headingId = `${section.id}-heading`;

  return (
    <section
      id={section.id}
      aria-labelledby={headingId}
      className="border-t border-line py-16"
    >
      <p aria-hidden="true" className="font-mono text-xs text-accent">
        {String(number).padStart(2, "0")} /
      </p>
      <h2
        id={headingId}
        className="mt-1 text-2xl font-semibold tracking-tight text-ink"
      >
        {section.label}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}
