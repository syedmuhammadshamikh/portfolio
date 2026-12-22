import { useEffect, useRef } from "react";
import { gsap } from "../lib/gsap";

const FINE_POINTER = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/**
 * Desktop-only pointer layer: a trailing ring that grows over interactive elements and
 * shows a contextual label from data-cursor, plus magnetic pull on [data-magnetic].
 * The native cursor stays visible; touch devices and reduced motion get nothing.
 */
export function PointerFX() {
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mq = window.matchMedia(FINE_POINTER);
    if (!mq.matches || !ring.current || !label.current) return;

    const el = ring.current;
    gsap.set(el, { xPercent: -50, yPercent: -50, autoAlpha: 0 });
    const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });

    let shown = false;
    let magnet: HTMLElement | null = null;

    const release = (m: HTMLElement) => gsap.to(m, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.4)" });

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!shown) {
        shown = true;
        gsap.set(el, { x: e.clientX, y: e.clientY });
        gsap.to(el, { autoAlpha: 1, duration: 0.3 });
      }
      xTo(e.clientX);
      yTo(e.clientY);

      const target = e.target instanceof Element ? e.target : null;

      const nextMagnet = target?.closest<HTMLElement>("[data-magnetic]") ?? null;
      if (nextMagnet !== magnet) {
        if (magnet) release(magnet);
        magnet = nextMagnet;
      }
      if (magnet) {
        const r = magnet.getBoundingClientRect();
        gsap.to(magnet, {
          x: (e.clientX - (r.left + r.width / 2)) * 0.28,
          y: (e.clientY - (r.top + r.height / 2)) * 0.35,
          duration: 0.5,
          ease: "power3.out",
          overwrite: "auto",
        });
      }

      const labelled = target?.closest<HTMLElement>("[data-cursor]");
      const interactive = target?.closest("a, button, [role='button'], input, textarea, select, label");
      const text = labelled?.dataset.cursor ?? "";
      if (label.current!.textContent !== text) label.current!.textContent = text;
      el.dataset.state = text ? "label" : interactive ? "hover" : "idle";
    };

    const onLeave = () => {
      shown = false;
      gsap.to(el, { autoAlpha: 0, duration: 0.2 });
      if (magnet) release(magnet);
      magnet = null;
    };
    const onDown = () => gsap.to(el, { scale: 0.85, duration: 0.15 });
    const onUp = () => gsap.to(el, { scale: 1, duration: 0.4, ease: "elastic.out(1, 0.5)" });

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      gsap.killTweensOf(el);
    };
  }, []);

  return (
    <div ref={ring} className="cursor" data-state="idle" aria-hidden="true">
      <span ref={label} className="cursor__label" />
    </div>
  );
}
