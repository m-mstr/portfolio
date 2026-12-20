import { SITE } from "@/content/site";

const LINK = "rounded-sm transition-colors hover:text-accent";

interface SiteFooterProps {
  /** Year shown in the copyright line. */
  year: number;
}

export function SiteFooter({ year }: SiteFooterProps) {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-6 text-sm text-muted">
        <p>
          © {year} {SITE.name}
        </p>
        <ul className="flex flex-wrap gap-x-5 gap-y-1">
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
