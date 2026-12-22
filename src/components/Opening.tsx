import Link from "next/link";

import { OpeningChart } from "@/components/OpeningChart";
import { OpeningIntro } from "@/components/OpeningIntro";
import { OPENING } from "@/content/opening";
import { SITE } from "@/content/site";
import { splitHighlight } from "@/lib/highlight";

function Tagline() {
  const parts = splitHighlight(SITE.tagline, OPENING.highlight);
  return (
    <p className="self-center text-[clamp(15px,min(4.4vw,2.4svh),20px)] leading-tight text-ink [grid-area:tag] sm:max-w-[24ch] sm:self-auto short:max-w-none sm:text-[clamp(16px,min(2.2vw,3.2svh),26px)] short:text-[clamp(13px,4.6svh,20px)]">
      {parts ? (
        <>
          {parts[0]}
          {/* Kept on one line; if it ever wraps, each piece gets its own rounded ends. */}
          <mark className="rounded-md bg-highlight box-decoration-clone px-1.5 whitespace-nowrap text-on-highlight">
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

/** The hero's text: what the intro brings in once the chart breaks apart. Each part is placed by the hero's grid (OpeningIntro). */
function Copy() {
  const [first, ...rest] = SITE.name.split(" ");
  return (
    <>
      <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-muted uppercase [grid-area:loc]">
        {SITE.location}
      </p>
      <h1 className="self-center text-[clamp(36px,min(13vw,7svh),56px)] leading-[0.88] font-bold tracking-[-0.055em] text-ink [grid-area:name] sm:text-[clamp(36px,min(9vw,20svh_-_54px),128px)] short:text-[clamp(24px,10svh,56px)]">
        <span className="block">{first}</span>{" "}
        <span className="block">{rest.join(" ")}</span>
      </h1>
      <Tagline />
      <div className="flex flex-wrap gap-3 [grid-area:btn] max-sm:grid max-sm:grid-cols-2 short:flex-nowrap">
        <Link
          href="/#projects"
          className="inline-flex justify-center rounded-xl border border-transparent bg-ink px-4 py-[clamp(6px,1.2svh,10px)] text-[clamp(14px,2.1svh,16px)] short:px-3 short:py-[clamp(4px,1.6svh,8px)] short:text-[clamp(13px,4.6svh,16px)] font-bold text-page transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          See my work ↓
        </Link>
        <a
          href={SITE.links.resume}
          className="inline-flex justify-center rounded-xl border border-ink px-4 py-[clamp(6px,1.2svh,10px)] text-[clamp(14px,2.1svh,16px)] short:px-3 short:py-[clamp(4px,1.6svh,8px)] short:text-[clamp(13px,4.6svh,16px)] font-bold text-ink transition hover:bg-ink hover:text-page focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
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
