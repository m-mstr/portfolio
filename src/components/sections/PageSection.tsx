import type { CSSProperties, ReactNode } from "react";

// Phones: 15px card text (16px stays for the page's main text) and a little less padding.
export const TILE =
  "reveal rounded-2xl border border-line bg-tile p-8 lg:p-10 max-sm:p-5 max-sm:text-[15px]";

/** 0 = left tile in a row, 1 = right (reveals later). */
export function revealStep(step: 0 | 1): CSSProperties {
  return { "--reveal-step": step } as CSSProperties;
}

const CHIP_SHAPE = "rounded-full border px-2.5 py-0.5 font-mono text-xs";
export const CHIP_ROW = "flex flex-wrap gap-2.5";
export const CHIP = `${CHIP_SHAPE} border-line text-ink`;
export const HIGHLIGHT_CHIP = `${CHIP_SHAPE} border-highlight bg-highlight text-on-highlight`;

export const LABEL = "font-mono text-xs tracking-widest text-muted uppercase";

interface PageSectionProps {
  /** id is the anchor; label is the heading. */
  section: { readonly id: string; readonly label: string };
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
