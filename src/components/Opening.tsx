import Link from "next/link";

import { OpeningChart } from "@/components/OpeningChart";
import { OPENING } from "@/content/opening";
import { SITE } from "@/content/site";
import { splitHighlight } from "@/lib/highlight";

const RESULT = [
  ["name", SITE.name],
  ["role", OPENING.result.role],
  ["focus", OPENING.result.focus],
] as const;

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

function Terminal() {
  return (
    <div className="w-full max-w-xl rounded-[18px] border border-line bg-terminal pb-[18px] font-mono text-[13px] leading-relaxed text-terminal-ink shadow-[0_30px_80px_-30px_rgb(0_0_0/0.6)] [font-variant-ligatures:none] sm:text-sm lg:w-auto lg:max-w-none lg:min-w-[520px]">
      <div
        aria-hidden="true"
        className="mb-3 flex gap-1.5 border-b border-terminal-line px-3.5 py-3"
      >
        <i className="size-[11px] rounded-full bg-terminal-line" />
        <i className="size-[11px] rounded-full bg-terminal-line" />
        <i className="size-[11px] rounded-full bg-terminal-line" />
      </div>
      <pre className="mx-[18px] whitespace-pre-wrap text-terminal-accent">
        <code>{OPENING.query}</code>
        <span
          aria-hidden="true"
          className="ml-px inline-block h-[1.1em] w-[0.6em] translate-y-0.5 bg-terminal-accent"
        />
      </pre>
      <p className="mx-[18px] mt-2 text-terminal-muted">
        1 row in set (0.01 sec)
      </p>
      <table
        aria-label="Query result"
        className="mx-[18px] mt-2.5 w-[calc(100%-36px)] border-collapse"
      >
        <tbody>
          {RESULT.map(([column, value]) => (
            <tr key={column}>
              <th
                scope="row"
                className="w-[6.5em] border border-terminal-line px-2.5 py-1.5 text-left font-normal text-terminal-muted"
              >
                {column}
              </th>
              <td className="border border-terminal-line px-2.5 py-1.5">
                {value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Static finished state; the animation comes later. */
export function Opening() {
  const [first, ...rest] = SITE.name.split(" ");
  return (
    <section className="flex min-h-[calc(100svh-3rem)] flex-col bg-[radial-gradient(600px_circle_at_50%_40%,var(--spot),transparent_60%)]">
      <div className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-10 px-5 py-16 lg:grid-cols-[auto_auto] lg:justify-between">
        <div>
          <p className="mb-2.5 font-mono text-[11px] font-bold tracking-[0.12em] text-muted uppercase">
            {SITE.location}
          </p>
          <h1 className="text-[clamp(56px,9vw,128px)] leading-[0.88] font-bold tracking-[-0.055em] text-ink">
            <span className="block">{first}</span>{" "}
            <span className="block">{rest.join(" ")}</span>
          </h1>
          <Tagline />
          <div className="mt-6">
            <Link
              href="/#projects"
              className="inline-flex rounded-xl border border-transparent bg-ink px-4 py-2.5 font-bold text-page transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              See my work ↓
            </Link>
          </div>
        </div>
        <Terminal />
      </div>
      <OpeningChart {...OPENING.chart} />
    </section>
  );
}
