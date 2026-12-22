import { createContext, useCallback, useContext, useLayoutEffect, useRef, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ScrollTrigger, gsap, prefersReducedMotion } from "./gsap";

type Go = (to: string, label?: string) => void;

const TransitionContext = createContext<Go>(() => {});

/**
 * Route changes play a curtain: it rises over the old page (carrying the destination's
 * name), the route swaps underneath, and it lifts off the new page. Browser back/forward
 * skip the curtain and navigate normally, so history always works.
 */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const curtain = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const pending = useRef(false);

  const go = useCallback<Go>(
    (to, text) => {
      const url = new URL(to, window.location.href);
      if (url.pathname === window.location.pathname) {
        const target = url.hash && document.getElementById(url.hash.slice(1));
        if (target) target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
        else window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
        return;
      }
      if (pending.current) return;
      if (prefersReducedMotion() || !curtain.current) {
        navigate(to);
        return;
      }
      pending.current = true;
      if (label.current) label.current.textContent = text ?? "";
      gsap
        .timeline()
        .set(curtain.current, { autoAlpha: 1, yPercent: 100 })
        .to(curtain.current, { yPercent: 0, duration: 0.75, ease: "power4.inOut" })
        .fromTo(label.current, { yPercent: 110 }, { yPercent: 0, duration: 0.7, ease: "expo.out" }, "-=0.35")
        .add(() => navigate(to));
    },
    [navigate],
  );

  // After the new route has rendered: start at the top (unless a hash says otherwise), then lift.
  useLayoutEffect(() => {
    if (!location.hash) window.scrollTo(0, 0);
    if (!pending.current) return;
    pending.current = false;
    ScrollTrigger.refresh();
    gsap
      .timeline()
      .to(label.current, { yPercent: -110, duration: 0.5, ease: "power3.in" })
      .to(curtain.current, { yPercent: -100, duration: 0.85, ease: "power4.inOut" }, "-=0.15")
      .set(curtain.current, { autoAlpha: 0 });
  }, [location.key, location.hash]);

  return (
    <TransitionContext.Provider value={go}>
      {children}
      <div ref={curtain} className="curtain" aria-hidden="true">
        <span className="curtain__mask">
          <span ref={label} className="curtain__label" />
        </span>
      </div>
    </TransitionContext.Provider>
  );
}

// Hook and provider belong together; splitting files would only scatter the transition logic.
// eslint-disable-next-line react-refresh/only-export-components
export const useTransitionNav = () => useContext(TransitionContext);

type LinkProps = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  to: string;
  label?: string;
  children: ReactNode;
};

/** A real <a href> (so open-in-new-tab and crawlers work) that plays the curtain on plain clicks. */
export function TransitionLink({ to, label, onClick, children, ...rest }: LinkProps) {
  const go = useTransitionNav();
  return (
    <a
      href={to}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        go(to, label);
      }}
    >
      {children}
    </a>
  );
}
