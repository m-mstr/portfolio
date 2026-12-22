import type { ReactNode } from "react";

import { Opening } from "@/components/Opening";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { ContactPanel } from "@/components/sections/ContactPanel";
import { ExperienceList } from "@/components/sections/ExperienceList";
import { PageSection } from "@/components/sections/PageSection";
import { ProjectsGrid } from "@/components/sections/ProjectsGrid";
import { SkillsGrid } from "@/components/sections/SkillsGrid";
import { CONTACT } from "@/content/contact";
import { EXPERIENCE } from "@/content/experience";
import { PROJECTS } from "@/content/projects";
import { SECTIONS, type SectionId } from "@/content/site";
import { SKILL_GROUPS } from "@/content/skills";
import { personJsonLd, serializeJsonLd } from "@/lib/personJsonLd";
import { siteUrl } from "@/lib/siteUrl";

// Record<SectionId>: the build fails if a section has no content.
const SECTION_CONTENT: Record<SectionId, ReactNode> = {
  projects: <ProjectsGrid projects={PROJECTS} />,
  experience: <ExperienceList jobs={EXPERIENCE} />,
  skills: <SkillsGrid groups={SKILL_GROUPS} />,
  contact: <ContactPanel heading={CONTACT.heading} message={CONTACT.message} />,
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(personJsonLd(siteUrl())),
        }}
      />
      <Opening />
      <div className="mx-auto max-w-7xl px-5">
        {SECTIONS.map((section, index) => (
          <PageSection key={section.id} section={section} number={index + 1}>
            {SECTION_CONTENT[section.id]}
          </PageSection>
        ))}

        <RevealOnScroll />
      </div>
    </>
  );
}
