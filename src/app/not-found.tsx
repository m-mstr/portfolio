import Link from "next/link";

import { LABEL } from "@/components/sections/PageSection";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col items-start gap-5 px-5 py-32">
      <p className={LABEL}>404</p>
      <h1 className="text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
        Page not found
      </h1>
      <p className="max-w-xl text-lg text-muted">
        There&apos;s nothing at this address. It may have moved, or the link may
        be mistyped.
      </p>
      <Link
        href="/"
        className="mt-2 inline-flex rounded-xl bg-ink px-4 py-2.5 font-bold text-page transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span aria-hidden="true">←&nbsp;</span>Back to home
      </Link>
    </div>
  );
}
