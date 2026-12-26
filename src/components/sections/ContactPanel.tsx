import { GitHubIcon, LinkedInIcon } from "@/components/BrandIcons";
import { SITE } from "@/content/site";

import { EmailLink } from "./EmailLink";
import { TILE } from "./PageSection";

const BUTTON =
  "rounded-lg px-4 py-2 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const ICON_BUTTON =
  "inline-flex items-center rounded-lg border border-muted p-2.5 text-ink transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

interface ContactPanelProps {
  heading: string;
  message: string;
  email: { user: string; domain: string };
}

export function ContactPanel({ heading, message, email }: ContactPanelProps) {
  return (
    <div
      className={`${TILE} flex flex-wrap items-center justify-between gap-6`}
    >
      <div className="min-w-[min(16rem,100%)] flex-1">
        <h3 className="text-lg font-semibold text-ink">{heading}</h3>
        <p className="mt-1 text-muted">{message}</p>
      </div>
      <p className="flex flex-wrap gap-3 max-sm:gap-2">
        <EmailLink
          user={email.user}
          domain={email.domain}
          className={`${BUTTON} bg-accent text-page hover:bg-ink`}
        />
        <span className="flex gap-3 max-sm:gap-2">
          <a
            href={SITE.links.github}
            aria-label="GitHub"
            title="GitHub"
            className={ICON_BUTTON}
          >
            <GitHubIcon />
          </a>
          <a
            href={SITE.links.linkedin}
            aria-label="LinkedIn"
            title="LinkedIn"
            className={ICON_BUTTON}
          >
            <LinkedInIcon />
          </a>
        </span>
      </p>
    </div>
  );
}
