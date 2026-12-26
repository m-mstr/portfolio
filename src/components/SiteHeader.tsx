import Link from "next/link";

import { SECTIONS, SITE } from "@/content/site";

import { GitHubIcon, LinkedInIcon } from "./BrandIcons";
import { HeaderMenu } from "./HeaderMenu";
import { MotionToggle } from "./MotionToggle";

const LINK =
  "rounded-sm text-muted transition-colors hover:text-accent focus-visible:text-accent";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 h-(--header) border-b border-line bg-page/85 backdrop-blur">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-6 px-5">
        <Link
          href="/"
          className="rounded-sm font-semibold tracking-tight text-ink transition-colors hover:text-accent"
        >
          {SITE.name}
        </Link>
        <div className="flex items-center gap-6">
          <HeaderMenu>
            <nav aria-label="Main">
              <ul className="flex gap-x-5 text-sm md:items-center max-md:flex-col max-md:gap-y-4 max-md:text-base">
                {SECTIONS.map((section) => (
                  <li key={section.id}>
                    <Link href={`/#${section.id}`} className={LINK}>
                      {section.label}
                    </Link>
                  </li>
                ))}
                <li className="flex items-center gap-4">
                  <a
                    href={SITE.links.github}
                    aria-label="GitHub"
                    title="GitHub"
                    className={`${LINK} inline-flex p-0.5`}
                  >
                    <GitHubIcon />
                  </a>
                  <a
                    href={SITE.links.linkedin}
                    aria-label="LinkedIn"
                    title="LinkedIn"
                    className={`${LINK} inline-flex p-0.5`}
                  >
                    <LinkedInIcon />
                  </a>
                </li>
              </ul>
            </nav>
            <MotionToggle className="max-md:mt-5" />
          </HeaderMenu>
          <a
            href={SITE.links.resume}
            className="rounded-lg border border-accent px-3 py-1 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-page focus-visible:bg-accent focus-visible:text-page"
          >
            Resume
          </a>
        </div>
      </div>
    </header>
  );
}
