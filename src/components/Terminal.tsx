import type { Ref } from "react";

import { OPENING } from "@/content/opening";
import { SITE } from "@/content/site";

const RESULT = [
  ["name", SITE.name],
  ["role", OPENING.result.role],
  ["focus", OPENING.result.focus],
] as const;

export const RESULT_ROWS = RESULT.length;

export type CursorMode = "solid" | "blink";

function Cursor({ mode }: { mode: CursorMode }) {
  return (
    <span
      aria-hidden="true"
      data-cursor={mode}
      className="ml-px inline-block h-[1.1em] w-[0.6em] translate-y-0.5 bg-terminal-accent"
    />
  );
}

type Props = {
  ref?: Ref<HTMLDivElement>;
  /** Typed so far. Leave out to show the finished query. */
  typed?: string;
  cursor: CursorMode;
  isResultShown: boolean;
  rowsShown: number;
};

export function Terminal({
  ref,
  typed,
  cursor,
  isResultShown,
  rowsShown,
}: Props) {
  const isTyping = typed !== undefined;
  return (
    <div
      ref={ref}
      data-terminal
      className="relative isolate w-full max-w-xl pb-[18px] font-mono text-[13px] leading-relaxed text-terminal-ink [font-variant-ligatures:none] sm:text-sm lg:w-auto lg:max-w-none lg:min-w-[520px]"
    >
      {/* The box is a layer, so the intro can shorten it without moving the page. */}
      <div
        aria-hidden="true"
        data-terminal-bg
        className="absolute inset-x-0 top-0 bottom-(--intro-cut,0px) -z-10 rounded-[18px] border border-line bg-terminal shadow-[0_30px_80px_-30px_rgb(0_0_0/0.6)]"
      />
      <div
        aria-hidden="true"
        className="mb-3 flex gap-1.5 border-b border-terminal-line px-3.5 py-3"
      >
        <i className="size-[11px] rounded-full bg-terminal-line" />
        <i className="size-[11px] rounded-full bg-terminal-line" />
        <i className="size-[11px] rounded-full bg-terminal-line" />
      </div>
      <pre className="relative mx-[18px] whitespace-pre-wrap text-terminal-accent">
        {/* While typing, the full query keeps its space and stays readable to screen readers. */}
        <code className={isTyping ? "text-transparent" : undefined}>
          {OPENING.query}
        </code>
        {isTyping ? (
          <span aria-hidden="true" data-typed className="absolute inset-0">
            {typed}
            <Cursor mode={cursor} />
          </span>
        ) : (
          <Cursor mode={cursor} />
        )}
      </pre>
      <div data-result={isResultShown ? "shown" : "hidden"}>
        <p className="mx-[18px] mt-2 text-terminal-muted">
          1 row in set (0.01 sec)
        </p>
        <table
          aria-label="Query result"
          className="mx-[18px] mt-2.5 w-[calc(100%-36px)] border-collapse"
        >
          <tbody>
            {RESULT.map(([column, value], index) => (
              <tr
                key={column}
                data-row={index < rowsShown ? "shown" : "hidden"}
              >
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
    </div>
  );
}
