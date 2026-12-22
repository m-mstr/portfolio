import { EXPERIENCE } from "@/content/experience";
import { SITE } from "@/content/site";

// No email or phone: structured data is public and scraped.
export function personJsonLd(url: string) {
  const [current] = EXPERIENCE;
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: SITE.name,
    url,
    jobTitle: current.roles[0].title,
    worksFor: { "@type": "Organization", name: current.organization },
    sameAs: [SITE.links.github, SITE.links.linkedin],
    address: {
      "@type": "PostalAddress",
      addressRegion: "Maryland",
      addressCountry: "US",
    },
  };
}

/** JSON for a script tag: "<" is escaped so the text can't close the tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
