import { describe, expect, test } from "vitest";

import { SITE } from "@/content/site";

import { personJsonLd, serializeJsonLd } from "./personJsonLd";

describe("personJsonLd", () => {
  const person = personJsonLd("https://example.dev");

  test("describes the site owner", () => {
    expect(person).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Person",
      name: SITE.name,
      url: "https://example.dev",
      jobTitle: "Data Insights and Reporting Specialist",
      worksFor: { "@type": "Organization", name: "Xactus" },
      sameAs: [SITE.links.github, SITE.links.linkedin],
      address: {
        "@type": "PostalAddress",
        addressRegion: "Maryland",
        addressCountry: "US",
      },
    });
  });

  test("never includes an email or phone number", () => {
    const json = JSON.stringify(person);

    expect(json).not.toMatch(/email|telephone|@[a-z]+\./i);
  });

  test("serializes without a raw < so it can't close its script tag", () => {
    const json = serializeJsonLd({ name: "</script><b>" });

    expect(json).not.toContain("<");
    expect(JSON.parse(json)).toEqual({ name: "</script><b>" });
  });
});
