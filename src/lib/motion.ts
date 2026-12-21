import { useSyncExternalStore } from "react";

export type Motion = "on" | "off";

/** localStorage key, also read by INTRO_SCRIPT before the page paints. */
export const MOTION_KEY = "motion";

const listeners = new Set<() => void>();

/** <html data-motion="off"> is the source of truth: set early by INTRO_SCRIPT, then here. */
export function getMotion(): Motion {
  return document.documentElement.dataset.motion === "off" ? "off" : "on";
}

export function setMotion(motion: Motion): void {
  const html = document.documentElement;
  if (motion === "off") html.dataset.motion = "off";
  else delete html.dataset.motion;
  try {
    localStorage.setItem(MOTION_KEY, motion);
  } catch {
    // Storage blocked: the choice still holds until the page reloads.
  }
  listeners.forEach((listener) => listener());
}

export function subscribeMotion(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useMotion(): Motion {
  return useSyncExternalStore(subscribeMotion, getMotion, () => "on");
}
