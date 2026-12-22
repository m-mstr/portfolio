import type { TypedSegment } from "@/lib/introTimeline";

export interface OpeningContent {
  /** Part of SITE.tagline shown highlighted. */
  readonly highlight: string;
  /** Typed in this order on load; each pause is counted in cursor blinks. */
  readonly typing: readonly TypedSegment[];
  /** The typing joined: the finished query. */
  readonly query: string;
  readonly result: { readonly role: string; readonly focus: string };
  readonly chart: {
    /** Read out in place of the chart. */
    readonly description: string;
    readonly startLabel: string;
    readonly endLabel: string;
    readonly caption: string;
  };
}

const TYPING: readonly TypedSegment[] = [
  { text: "select", pauseBlinks: 1.5 },
  { text: " name, role, focus", pauseBlinks: 1.5 },
  { text: "\nfrom me;", pauseBlinks: 1 },
];

export const OPENING: OpeningContent = {
  highlight: "building toward",
  typing: TYPING,
  query: TYPING.map((segment) => segment.text).join(""),
  result: {
    role: "Data Insights and Reporting Specialist",
    focus: "Analytics & software engineering",
  },
  chart: {
    description:
      "Daily manual reporting time fell from four to six hours to near zero after I automated it.",
    startLabel: "Before: 4–6 hrs/day",
    endLabel: "Now: ~0",
    caption: "Manual reporting time, before and after the KPI system I built",
  },
};
