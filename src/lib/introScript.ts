// Runs in <head> before the page paints, so the hero starts hidden instead of flashing.
// OpeningIntro.tsx takes over from "pending"; globals.css shows everything after 12s if it never does.
export const INTRO_SCRIPT = `try{if(location.pathname==="/"&&!location.hash&&matchMedia("(prefers-reduced-motion: no-preference)").matches)document.documentElement.dataset.intro="pending"}catch(e){}`;
