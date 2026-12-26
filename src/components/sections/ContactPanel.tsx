import { SITE } from "@/content/site";

import { EmailLink } from "./EmailLink";
import { TILE } from "./PageSection";

const BUTTON =
  "rounded-lg px-4 py-2 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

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
      <div>
        <h3 className="text-lg font-semibold text-ink">{heading}</h3>
        <p className="mt-1 text-muted">{message}</p>
      </div>
      <p className="flex flex-wrap gap-3">
        <EmailLink
          user={email.user}
          domain={email.domain}
          className={`${BUTTON} bg-accent text-page hover:bg-ink`}
        />
        <a
          href={SITE.links.github}
          className={`${BUTTON} border border-muted text-ink hover:border-accent hover:text-accent`}
        >
          GitHub
        </a>
        <a
          href={SITE.links.linkedin}
          className={`${BUTTON} border border-muted text-ink hover:border-accent hover:text-accent`}
        >
          LinkedIn
        </a>
      </p>
    </div>
  );
}
