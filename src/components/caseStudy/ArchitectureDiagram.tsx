"use client";

import {
  type CSSProperties,
  Fragment,
  type ReactNode,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import type { DiagramStage } from "@/content/caseStudy";
import { getMotion, subscribeMotion } from "@/lib/motion";

// Plays once its top is 15% of the way up the screen, as the home page's tiles do.
const PLAY_SHARE = 0.15;
const PLAY_MARGIN = `0px 0px -${PLAY_SHARE * 100}% 0px`;

interface Props {
  stages: readonly DiagramStage[];
  caption: string;
}

// Underscores become wrap points (<wbr>), so long model names fit narrow boxes.
function wrappable(name: string): ReactNode {
  return name.split("_").map((part, i) => (
    <Fragment key={i}>
      {i > 0 && (
        <>
          _<wbr />
        </>
      )}
      {part}
    </Fragment>
  ));
}
const step = (n: number) => ({ "--step": n }) as CSSProperties;

/** Stages build in left to right the first time it scrolls into view. */
export function ArchitectureDiagram({ stages, caption }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"waiting" | "shown">();

  // A layout effect, and one already in view stays shown: the page's first paint has it visible.
  useLayoutEffect(() => {
    const figure = ref.current;
    if (
      !figure ||
      typeof IntersectionObserver !== "function" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      getMotion() === "off" ||
      figure.getBoundingClientRect().top < innerHeight * (1 - PLAY_SHARE)
    ) {
      return;
    }
    setState("waiting");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setState("shown");
        observer.disconnect();
      },
      { rootMargin: PLAY_MARGIN },
    );
    observer.observe(figure);
    // Motion switched off while it waits: show it all, no build.
    const unsubscribe = subscribeMotion(() => {
      if (getMotion() !== "off") return;
      observer.disconnect();
      setState(undefined);
    });
    return () => {
      observer.disconnect();
      unsubscribe();
    };
  }, []);

  return (
    <figure ref={ref} data-diagram={state} className="flex flex-col gap-4">
      <ol
        aria-label="Pipeline stages"
        className="flex flex-col items-stretch gap-3 lg:flex-row"
      >
        {stages.map((stage, index) => (
          <li
            key={stage.name}
            className="flex flex-col items-center gap-3 lg:flex-1 lg:flex-row"
          >
            {index > 0 && (
              <span
                aria-hidden="true"
                data-arrow
                style={step(index * 2 - 1)}
                className="font-mono text-lg text-accent"
              >
                <span className="lg:hidden">↓</span>
                <span className="hidden lg:inline">→</span>
              </span>
            )}
            <div
              data-stage
              style={step(index * 2)}
              className="w-full flex-1 self-stretch rounded-xl border border-line bg-tile p-4"
            >
              <h3 className="font-mono text-xs tracking-widest text-accent uppercase">
                {stage.name}
              </h3>
              <ul className="mt-3 space-y-1 font-mono text-xs text-ink">
                {stage.items.map((item) => (
                  <li key={item}>{wrappable(item)}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
      <figcaption className="text-sm text-muted">{caption}</figcaption>
    </figure>
  );
}
