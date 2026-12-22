import type { RefObject } from "react";
import { MQ, SplitText, gsap, useGSAP } from "./gsap";

/**
 * Declarative scroll reveals shared by every page. Mark an element with data-reveal:
 *
 *   lines   — masked line-by-line rise (paragraphs, statements)
 *   words   — masked word stagger (short headings)
 *   chars   — masked character stagger (one or two words only)
 *   up      — simple rise + fade (cards, meta rows)
 *   stagger — its direct children rise in sequence (lists)
 *   clip    — wipe open from the bottom (images, figures)
 *
 * Rises use opacity (not autoAlpha) so links inside stay in the tab order before they reveal.
 * SplitText's autoSplit re-splits after font loading and resizes, so line breaks stay correct.
 */
export function useReveals(scope: RefObject<HTMLElement>, dependencies: unknown[] = []) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const q = gsap.utils.selector(scope);
        const trigger = (el: Element) => ({ trigger: el, start: "top 88%", once: true });

        const split = (el: HTMLElement, type: "lines" | "words" | "chars", stagger: number) =>
          SplitText.create(el, {
            type: type === "lines" ? "lines" : `words${type === "chars" ? ",chars" : ""}`,
            mask: type === "chars" ? "words" : type,
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(type === "lines" ? self.lines : type === "words" ? self.words : self.chars, {
                yPercent: 115,
                duration: type === "chars" ? 0.9 : 1.15,
                stagger,
                scrollTrigger: trigger(el),
              }),
          });

        q<HTMLElement>("[data-reveal='lines']").forEach((el) => split(el, "lines", 0.09));
        q<HTMLElement>("[data-reveal='words']").forEach((el) => split(el, "words", 0.05));
        q<HTMLElement>("[data-reveal='chars']").forEach((el) => split(el, "chars", 0.022));

        q<HTMLElement>("[data-reveal='up']").forEach((el) =>
          gsap.from(el, { y: 36, opacity: 0, duration: 1.1, scrollTrigger: trigger(el) }),
        );
        q<HTMLElement>("[data-reveal='stagger']").forEach((el) =>
          gsap.from(el.children, { y: 28, opacity: 0, duration: 0.9, stagger: 0.07, scrollTrigger: trigger(el) }),
        );
        q<HTMLElement>("[data-reveal='clip']").forEach((el) =>
          gsap.fromTo(
            el,
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut", scrollTrigger: trigger(el) },
          ),
        );
      });
      return () => mm.revert();
    },
    { scope, dependencies, revertOnUpdate: true },
  );
}
