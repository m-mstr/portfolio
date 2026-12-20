import Link from "next/link";

import { SITE } from "@/content/site";

// The transparent border keeps a visible edge in Windows high-contrast mode.
const BUTTON =
  "inline-flex items-center rounded-md border border-transparent px-5 py-2.5 font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

/**
 * The first thing visitors see. A simple placeholder for now: the animated
 * opening will replace this component without changing the rest of the page.
 */
export function Opening() {
  return (
    <section className="py-24">
      <h1 className="text-4xl font-bold tracking-tight text-ink sm:text-6xl">
        {SITE.name}
      </h1>
      <p className="mt-4 max-w-xl text-lg text-muted sm:text-xl">
        {SITE.tagline}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/#projects"
          className={`${BUTTON} bg-highlight text-on-highlight hover:opacity-90`}
        >
          See projects
        </Link>
        {/* Outline uses muted, not line: button edges need 3:1 contrast. */}
        <a
          href={SITE.links.github}
          className={`${BUTTON} border-muted text-ink hover:border-accent hover:text-accent`}
        >
          GitHub
        </a>
      </div>
    </section>
  );
}
