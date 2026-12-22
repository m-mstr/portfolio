import type { Metadata } from "next";
import Link from "next/link";

import { ArchitectureDiagram } from "@/components/caseStudy/ArchitectureDiagram";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import {
  HIGHLIGHT_CHIP,
  LABEL,
  PageSection,
  TILE,
} from "@/components/sections/PageSection";
import { CASE_STUDY } from "@/content/caseStudy";
import { HEADACHE_WEATHER } from "@/content/projects";
import { SITE } from "@/content/site";

const TITLE = `${HEADACHE_WEATHER.title} | ${SITE.name}`;

export const metadata: Metadata = {
  title: TITLE,
  description: HEADACHE_WEATHER.summary,
  // A page's openGraph replaces the layout's, so the site name is repeated.
  openGraph: {
    type: "article",
    siteName: SITE.name,
    title: TITLE,
    description: HEADACHE_WEATHER.summary,
  },
};

const LIST = "list-disc space-y-2 pl-5 text-muted marker:text-line";
const source = HEADACHE_WEATHER.links.find((link) => link.label === "Source");

const SECTIONS = [
  {
    section: { id: "why", label: "Why I built it" },
    content: (
      <div className="flex max-w-3xl flex-col gap-4 text-lg text-muted">
        {CASE_STUDY.why.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    ),
  },
  {
    section: { id: "architecture", label: "Architecture" },
    content: (
      <ArchitectureDiagram
        stages={CASE_STUDY.stages}
        caption="The pipeline, from sources to the marts that analysis reads from."
      />
    ),
  },
  {
    section: { id: "decisions", label: "Key decisions" },
    content: (
      // An odd last tile takes the full row.
      <div className="grid gap-4 md:grid-cols-2 md:[&>:last-child:nth-child(odd)]:col-span-2">
        {CASE_STUDY.decisions.map((decision) => (
          <article
            key={decision.title}
            className={`${TILE} flex flex-col gap-3`}
          >
            <h3 className="text-lg font-semibold text-ink">{decision.title}</h3>
            <p className="text-ink">{decision.choice}</p>
            <p className={LABEL}>Why</p>
            <p className="text-muted">{decision.why}</p>
          </article>
        ))}
      </div>
    ),
  },
  {
    section: { id: "testing", label: "Testing" },
    content: (
      <ul className={`${LIST} max-w-3xl`}>
        {CASE_STUDY.testing.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    ),
  },
  {
    section: { id: "next", label: "What's next" },
    content: (
      <ul className={`${LIST} max-w-3xl`}>
        {CASE_STUDY.next.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    ),
  },
];

export default function CaseStudy() {
  return (
    <div className="mx-auto max-w-7xl px-5">
      <div className="flex flex-col gap-5 py-16">
        <Link
          href="/#projects"
          className="w-fit rounded-sm text-sm text-muted transition-colors hover:text-accent focus-visible:text-accent"
        >
          <span aria-hidden="true">←</span> Back to projects
        </Link>
        <p className={LABEL}>Case study</p>
        <h1 className="text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          {HEADACHE_WEATHER.title}
        </h1>
        <p className="max-w-3xl text-lg text-muted">
          {HEADACHE_WEATHER.summary}
        </p>
        <ul aria-label="Tools" className="flex flex-wrap gap-2">
          {HEADACHE_WEATHER.stack.map((tool) => (
            <li key={tool} className={HIGHLIGHT_CHIP}>
              {tool}
            </li>
          ))}
        </ul>
        {source && (
          <a
            href={source.href}
            className="w-fit rounded-sm font-semibold text-accent underline-offset-4 hover:underline"
          >
            Source on GitHub <span aria-hidden="true">→</span>
          </a>
        )}
      </div>

      {SECTIONS.map(({ section, content }, index) => (
        <PageSection key={section.id} section={section} number={index + 1}>
          {content}
        </PageSection>
      ))}

      <RevealOnScroll />
    </div>
  );
}
