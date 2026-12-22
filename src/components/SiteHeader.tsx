import Link from "next/link";

import { SECTIONS, SITE } from "@/content/site";

import { MotionToggle } from "./MotionToggle";

const LINK =
  "rounded-sm text-muted transition-colors hover:text-accent focus-visible:text-accent";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-page/85 backdrop-blur">
      {/* Links wrap onto a second row on small screens: no hamburger menu. */}
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3">
        <Link
          href="/"
          className="rounded-sm font-semibold tracking-tight text-ink transition-colors hover:text-accent"
        >
          {SITE.name}
        </Link>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <nav aria-label="Main">
            <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
              {SECTIONS.map((section) => (
                <li key={section.id}>
                  <Link href={`/#${section.id}`} className={LINK}>
                    {section.label}
                  </Link>
                </li>
              ))}
              <li>
                <a href={SITE.links.github} className={LINK}>
                  GitHub
                </a>
              </li>
              <li>
                <a href={SITE.links.linkedin} className={LINK}>
                  LinkedIn
                </a>
              </li>
            </ul>
          </nav>
          <a
            href={SITE.links.resume}
            className="rounded-lg border border-accent px-3 py-1 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-page focus-visible:bg-accent focus-visible:text-page"
          >
            Resume
          </a>
          <MotionToggle />
        </div>
      </div>
    </header>
  );
}
