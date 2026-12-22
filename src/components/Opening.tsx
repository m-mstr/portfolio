import Link from "next/link";

import { OpeningChart } from "@/components/OpeningChart";
import { OpeningIntro } from "@/components/OpeningIntro";
import { OPENING } from "@/content/opening";
import { SITE } from "@/content/site";
import { splitHighlight } from "@/lib/highlight";

function Tagline() {
  const parts = splitHighlight(SITE.tagline, OPENING.highlight);
  return (
    <p className="mt-4 max-w-[24ch] text-[clamp(20px,2.2vw,26px)] leading-tight text-ink">
      {parts ? (
        <>
          {parts[0]}
          <mark className="rounded-md bg-highlight px-1.5 text-on-highlight">
            {parts[1]}
          </mark>
          {parts[2]}
        </>
      ) : (
        SITE.tagline
      )}
    </p>
  );
}

/** The hero's text: what the intro brings in once the chart breaks apart. */
function Copy() {
  const [first, ...rest] = SITE.name.split(" ");
  return (
    <>
      <p className="mb-2.5 font-mono text-[11px] font-bold tracking-[0.12em] text-muted uppercase">
        {SITE.location}
      </p>
      <h1 className="text-[clamp(56px,9vw,128px)] leading-[0.88] font-bold tracking-[-0.055em] text-ink">
        <span className="block">{first}</span>{" "}
        <span className="block">{rest.join(" ")}</span>
      </h1>
      <Tagline />
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/#projects"
          className="inline-flex rounded-xl border border-transparent bg-ink px-4 py-2.5 font-bold text-page transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          See my work ↓
        </Link>
        <a
          href={SITE.links.resume}
          className="inline-flex rounded-xl border border-ink px-4 py-2.5 font-bold text-ink transition hover:bg-ink hover:text-page focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Resume
        </a>
      </div>
    </>
  );
}

export function Opening() {
  return (
    <OpeningIntro copy={<Copy />} chart={<OpeningChart {...OPENING.chart} />} />
  );
}
