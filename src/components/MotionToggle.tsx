"use client";

import { setMotion, useMotion } from "@/lib/motion";

/** Pauses the point field and the cursor blink. Hidden by CSS when the system already reduces motion. */
export function MotionToggle() {
  const isOn = useMotion() === "on";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      data-motion-toggle
      onClick={() => setMotion(isOn ? "off" : "on")}
      className="rounded-sm font-mono text-xs text-muted transition-colors hover:text-accent focus-visible:text-accent"
    >
      Motion{" "}
      <span className={isOn ? "text-accent" : ""}>{isOn ? "on" : "off"}</span>
    </button>
  );
}
