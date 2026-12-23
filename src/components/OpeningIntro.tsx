"use client";

import {
  type PointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { OPENING } from "@/content/opening";
import { placeIntro } from "@/lib/introLayout";
import { introTimeline } from "@/lib/introTimeline";
import { getMotion, subscribeMotion } from "@/lib/motion";
import type { Point } from "@/lib/pointField";

import { RESULT_ROWS, Terminal } from "./Terminal";
import { type FieldStart, useIntroField } from "./useIntroField";

// "static" is the finished hero with no intro: the server render, reduced motion, no JavaScript.
type Stage = "static" | "typing" | "result" | "chart" | "done";

// The CSS failsafe shows the page at 12s; starting after that would hide it again.
const LATEST_START_MS = 11_000;

const canMove = () =>
  getMotion() !== "off" &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches;

type Props = {
  /** Location, name, tagline and link: rises in when the intro ends. */
  copy: ReactNode;
  chart: ReactNode;
};

export function OpeningIntro({ copy, chart }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<Point | null>(null);
  const timersRef = useRef<number[]>([]);
  const offsetRef = useRef({ x: 0, y: 0 });
  // Decided once: survives React's development double-run of effects.
  const shouldPlayRef = useRef<boolean | null>(null);

  const [stage, setStage] = useState<Stage>("static");
  const [fieldStart, setFieldStart] = useState<FieldStart>("burst");
  const [typed, setTyped] = useState("");
  const [isBlinking, setIsBlinking] = useState(false);
  const [rowsShown, setRowsShown] = useState<number>(RESULT_ROWS);
  const isPlaying =
    stage === "typing" || stage === "result" || stage === "chart";

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const finish = useCallback(() => {
    clearTimers();
    setRowsShown(RESULT_ROWS);
    setIsBlinking(true);
    setStage("done");
  }, [clearTimers]);

  // No intro: the chart is already showing, so the loop starts there, unless it's off screen.
  const startFromChart = useCallback(() => {
    const hero = sectionRef.current?.getBoundingClientRect();
    const isHeroShown =
      !location.hash && !!hero && hero.bottom > 0 && hero.top < innerHeight;
    setFieldStart(isHeroShown ? "chart" : "settled");
    setStage("done");
  }, []);

  // A layout effect: the first painted frame is already the empty, centred terminal.
  useLayoutEffect(() => {
    const html = document.documentElement;
    shouldPlayRef.current ??=
      html.dataset.intro === "pending" &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches &&
      performance.now() < LATEST_START_MS &&
      window.scrollY === 0;
    if (!shouldPlayRef.current) {
      delete html.dataset.intro;
      // Next tick: the server-rendered chart is the same picture until then.
      const id = canMove() ? window.setTimeout(startFromChart) : 0;
      return () => {
        window.clearTimeout(id);
        delete html.dataset.intro;
      };
    }

    const t = introTimeline(OPENING.typing, RESULT_ROWS);
    const at = (ms: number, run: () => void) =>
      timersRef.current.push(window.setTimeout(run, ms));
    setStage("typing");
    setTyped("");
    setRowsShown(0);
    setIsBlinking(false);
    for (const key of t.keys) at(key.at, () => setTyped(key.text));
    for (const pause of t.pauses) {
      at(pause.from, () => setIsBlinking(true));
      at(pause.to, () => setIsBlinking(false));
    }
    at(t.resultAt, () => {
      setIsBlinking(true);
      setStage("result");
    });
    t.rowAt.forEach((ms, i) => at(ms, () => setRowsShown(i + 1)));
    at(t.chartAt, () => setStage("chart"));
    at(t.breakAt, () => setStage("done"));

    return () => {
      clearTimers();
      delete html.dataset.intro;
    };
  }, [clearTimers, startFromChart]);

  // Before the terminal moves below, so CSS picks the right transition.
  useLayoutEffect(() => {
    if (stage !== "static") document.documentElement.dataset.intro = stage;
  }, [stage]);

  useLayoutEffect(() => {
    const terminal = terminalRef.current;
    const section = sectionRef.current;
    const chart = chartRef.current;
    const figure = chart?.firstElementChild as HTMLElement | null | undefined;
    if (!terminal || !section || !chart || !figure) return;
    if (!isPlaying) {
      offsetRef.current = { x: 0, y: 0 };
      terminal.style.transform = "";
      terminal.style.removeProperty("--intro-cut");
      // Once the chart has fully faded out, so the burst starts where it was shown; a move while it shows at all is a layout shift.
      let isCancelled = false;
      const fades = chart.getAnimations?.() ?? [];
      void Promise.allSettled(fades.map((fade) => fade.finished)).then(() => {
        if (isCancelled) return;
        figure.removeAttribute("style");
        delete figure.dataset.lifted;
        chart.style.minHeight = "";
      });
      return () => {
        isCancelled = true;
      };
    }
    const place = () => {
      const pre = terminal.querySelector("pre");
      const cut =
        stage === "typing" && pre
          ? terminal.offsetHeight -
            (pre.offsetTop + pre.offsetHeight) -
            parseFloat(getComputedStyle(terminal).paddingBottom)
          : 0;
      // The page's width leaves out the scrollbar, so the terminal and the glow share a centre.
      const screen = {
        width: document.documentElement.clientWidth,
        height: window.innerHeight,
      };
      const placement = placeIntro(
        stage as "typing" | "result" | "chart",
        screen,
        { width: terminal.offsetWidth, height: terminal.offsetHeight },
        cut,
      );
      // Measured with the current move taken back out; scaling keeps the centre.
      const r = terminal.getBoundingClientRect();
      const centerX = r.left + r.width / 2 - offsetRef.current.x;
      const centerY = r.top + r.height / 2 - offsetRef.current.y;
      const x = screen.width / 2 - centerX;
      const y = placement.centerY - centerY;
      offsetRef.current = { x, y };
      terminal.style.setProperty("--intro-cut", `${cut}px`);
      terminal.style.transform = `translate(${x}px, ${y}px) scale(${placement.scale})`;

      if (!placement.chart) return;
      // Lifted out of its slot to fill the screen below the terminal; the slot keeps its height.
      if (figure.dataset.lifted === undefined)
        chart.style.minHeight = `${chart.getBoundingClientRect().height}px`;
      const s = section.getBoundingClientRect();
      figure.dataset.lifted = "";
      Object.assign(figure.style, {
        position: "absolute",
        left: "0",
        right: "0",
        top: `${placement.chart.top - s.top}px`,
        height: `${placement.chart.height}px`,
      });
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [stage, isPlaying]);

  // Any key, a scroll, or a click anywhere (the hidden header included) skips.
  useEffect(() => {
    if (!isPlaying) return;
    window.addEventListener("keydown", finish);
    window.addEventListener("scroll", finish);
    document.addEventListener("click", finish);
    return () => {
      window.removeEventListener("keydown", finish);
      window.removeEventListener("scroll", finish);
      document.removeEventListener("click", finish);
    };
  }, [isPlaying, finish]);

  // Off ends a playing intro; on starts the field over a static hero, unless the system reduces motion.
  useEffect(
    () =>
      subscribeMotion(() => {
        if (getMotion() === "off") {
          if (isPlaying) finish();
        } else if (stage === "static" && canMove()) {
          startFromChart();
        }
      }),
    [stage, isPlaying, finish, startFromChart],
  );

  useIntroField(
    stage === "chart" || stage === "done" ? stage : null,
    fieldStart,
    sectionRef,
    canvasRef,
    chartRef,
    pointerRef,
  );

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const point = { x: event.clientX - box.left, y: event.clientY - box.top };
    pointerRef.current = point;
    event.currentTarget.style.setProperty("--mx", `${point.x}px`);
    event.currentTarget.style.setProperty("--my", `${point.y}px`);
  };

  return (
    <section
      ref={sectionRef}
      data-opening
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        pointerRef.current = null;
      }}
      className="relative isolate flex min-h-[calc(100svh-var(--header))] flex-col overflow-x-clip"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 size-full"
      />
      {/* Upright phones: name beside tagline, then buttons, terminal. From sm: text left, terminal right. */}
      {/* At least half the opening, so the chart never takes more than the rest. */}
      <div className="mx-auto grid min-h-[calc((100svh-var(--header))/2)] w-full max-w-7xl content-center grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-[clamp(8px,1.8svh,20px)] px-5 pt-[clamp(8px,3svh,64px)] [grid-template-areas:'loc_loc'_'name_tag'_'btn_btn'_'term_term'] sm:grid-cols-[minmax(0,1fr)_auto] sm:grid-rows-[1fr_auto_auto_auto_auto_1fr] sm:gap-x-[clamp(24px,4vw,64px)] short:gap-y-1 short:pt-1 sm:[grid-template-areas:'._term'_'loc_term'_'name_term'_'tag_term'_'btn_term'_'._term']">
        <div data-intro-copy className="contents">
          {copy}
        </div>
        <Terminal
          ref={terminalRef}
          className="w-full self-center text-[clamp(11px,min(3.3vw,1.85svh),14px)] [grid-area:term] sm:w-[clamp(280px,44vw,560px)] short:w-[min(35em,56vw)] short:text-[clamp(9px,min(1.5vw,3.1svh),14px)] short:leading-snug"
          typed={isPlaying ? typed : undefined}
          cursor={isBlinking ? "blink" : "solid"}
          isResultShown={stage !== "typing"}
          rowsShown={rowsShown}
        />
      </div>
      <div
        ref={chartRef}
        data-intro-chart
        className="flex min-h-0 flex-1 flex-col"
      >
        {chart}
      </div>
      {isPlaying && (
        <button
          type="button"
          onClick={finish}
          className="absolute right-5 bottom-4 rounded-sm font-mono text-xs text-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Skip intro <span aria-hidden="true">→</span>
        </button>
      )}
    </section>
  );
}
