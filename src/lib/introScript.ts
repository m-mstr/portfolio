// Runs in <head> before the page paints, so the hero starts hidden instead of flashing.
// OpeningIntro.tsx takes over from "pending"; globals.css shows everything after 12s if it never does.
// A visitor who turned motion off (src/lib/motion.ts) gets data-motion="off" and no intro.
export const INTRO_SCRIPT = `try{var h=document.documentElement,off=false;try{off=localStorage.getItem("motion")==="off"}catch(e){}if(off)h.dataset.motion="off";else if(location.pathname==="/"&&!location.hash&&matchMedia("(prefers-reduced-motion: no-preference)").matches)h.dataset.intro="pending"}catch(e){}`;
