// PLACEHOLDER: real text comes later.

export interface OpeningContent {
  /** Part of SITE.tagline shown highlighted. */
  readonly highlight: string;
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

export const OPENING: OpeningContent = {
  highlight: "building toward",
  query: "SELECT name, role, focus\nFROM me;",
  result: {
    role: "Placeholder role",
    focus: "Placeholder focus",
  },
  chart: {
    description: "Placeholder: what the chart shows, in one sentence.",
    startLabel: "Placeholder start",
    endLabel: "Placeholder end",
    caption: "Placeholder caption",
  },
};
