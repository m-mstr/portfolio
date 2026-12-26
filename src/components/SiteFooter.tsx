import { SITE } from "@/content/site";

import { GitHubIcon, LinkedInIcon } from "./BrandIcons";

const LINK = "rounded-sm transition-colors hover:text-accent";

interface SiteFooterProps {
  year: number;
}

export function SiteFooter({ year }: SiteFooterProps) {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-6 text-sm text-muted">
        <p>
          © {year} {SITE.name}
        </p>
        <ul className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <li>
            <a
              href={SITE.links.github}
              aria-label="GitHub"
              title="GitHub"
              className={`${LINK} inline-flex p-0.5`}
            >
              <GitHubIcon />
            </a>
          </li>
          <li>
            <a
              href={SITE.links.linkedin}
              aria-label="LinkedIn"
              title="LinkedIn"
              className={`${LINK} inline-flex p-0.5`}
            >
              <LinkedInIcon />
            </a>
          </li>
          <li>
            <a href={SITE.links.source} className={LINK}>
              Source
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
