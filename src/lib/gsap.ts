import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";

// Registered once for the whole app. All four ship free with gsap >= 3.13.
gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, useGSAP);
gsap.defaults({ ease: "expo.out", duration: 1 });
ScrollTrigger.config({ ignoreMobileResize: true });

/**
 * Motion tiers. Content is never hidden by CSS: every start state is applied by GSAP
 * inside one of these queries, so reduced-motion visitors get the finished layout.
 */
export const MQ = {
  motion: "(prefers-reduced-motion: no-preference)",
  desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
  compact: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
} as const;

export const prefersReducedMotion = () => window.matchMedia(MQ.reduce).matches;

export { gsap, ScrollTrigger, SplitText, useGSAP };

// Dev-only handle for inspecting timelines from the console; stripped from production builds.
if (import.meta.env.DEV) Object.assign(window, { gsap, ScrollTrigger });

/**
 * Never strand an intro: a background tab or a starved frame loop can stall a timeline that
 * holds content hidden. If it hasn't finished well after it should have, finish it outright.
 * Returns a cleanup function.
 */
export function finishIfStalled(tl: gsap.core.Timeline, graceMs = 500) {
  const id = window.setTimeout(
    () => {
      if (tl.progress() < 1) tl.progress(1);
    },
    (tl.totalDuration() + tl.delay()) * 1000 + graceMs,
  );
  return () => clearTimeout(id);
}
