"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

interface EmailLinkProps {
  user: string;
  domain: string;
  className?: string;
}

/** Joined in the browser, so the HTML never holds the literal address. */
export function EmailLink({ user, domain, className = "" }: EmailLinkProps) {
  const inBrowser = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const address = inBrowser ? `${user}@${domain}` : undefined;

  return (
    <>
      <a href={address && `mailto:${address}`} className={className}>
        {address ?? "Email"}
      </a>
      <noscript>
        <span className="inline-block py-2 text-muted">
          {`${user} [at] ${domain}`}
        </span>
      </noscript>
    </>
  );
}
