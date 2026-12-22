import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { profile } from "../content/profile";
import { MQ, gsap, useGSAP } from "../lib/gsap";
import { TransitionLink } from "../lib/transition";
import { useActiveSection } from "../lib/useActiveSection";

const NAV_ITEMS = [
  { id: "work", label: "Work" },
  { id: "capabilities", label: "Skills" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
] as const;

const SECTION_IDS = NAV_ITEMS.map((i) => i.id);

/** Reads the data-theme of whichever section sits under the nav bar, so the bar recolours itself. */
function useToneUnderNav(pathname: string) {
  const [tone, setTone] = useState("light");
  useEffect(() => {
    let observer: IntersectionObserver | undefined;
    const frame = requestAnimationFrame(() => {
      const sections = document.querySelectorAll<HTMLElement>("main [data-theme], footer[data-theme]");
      observer = new IntersectionObserver(
        (entries) => {
          for (const e of entries) if (e.isIntersecting) setTone((e.target as HTMLElement).dataset.theme ?? "light");
        },
        { rootMargin: "-32px 0px -96% 0px" },
      );
      sections.forEach((s) => observer!.observe(s));
    });
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [pathname]);
  return tone;
}

export function Nav() {
  const { pathname } = useLocation();
  const onHome = pathname === "/";
  const active = useActiveSection(SECTION_IDS, onHome);
  const tone = useToneUnderNav(pathname);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const tl = useRef<gsap.core.Timeline>();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  // One reversible timeline for the menu; reduced motion gets the same states with zero duration.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ motion: MQ.motion, reduce: MQ.reduce }, (ctx) => {
        const d = (ctx.conditions as { motion: boolean }).motion ? 1 : 0;
        tl.current = gsap
          .timeline({ paused: true })
          .set(menu.current, { autoAlpha: 1 })
          .fromTo(
            menu.current,
            { clipPath: "inset(0% 0% 100% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7 * d, ease: "power4.inOut" },
          )
          .from(".mobile-menu__link span", { yPercent: 110, duration: 0.8 * d, stagger: 0.05 * d }, "-=0.3")
          .from(".mobile-menu__foot", { autoAlpha: 0, y: 16, duration: 0.5 * d }, "-=0.5");
      });
      return () => mm.revert();
    },
    { scope: menu },
  );

  useEffect(() => {
    const t = tl.current;
    if (!t) return;
    if (open) {
      t.timeScale(1).play();
      document.body.style.overflow = "hidden";
      menu.current?.querySelector<HTMLElement>("a")?.focus();
      const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }
    t.timeScale(1.6).reverse();
    document.body.style.overflow = "";
    if (document.activeElement && menu.current?.contains(document.activeElement)) toggle.current?.focus();
  }, [open]);

  const close = () => setOpen(false);
  const sectionHref = (id: string) => (onHome ? `#${id}` : `/#${id}`);

  return (
    <>
      <header className="nav" data-tone={open ? "dark" : tone} data-scrolled={scrolled}>
        <div className="container nav__inner">
          <TransitionLink to="/" label="Home" className="nav__brand" aria-label={`${profile.displayName} — home`}>
            <span className="nav__mark" aria-hidden="true">
              S<i />
            </span>
            <span className="nav__name">
              {profile.displayName}
              <small>{profile.title}</small>
            </span>
          </TransitionLink>

          <nav aria-label="Primary" className="nav__links">
            <ul>
              {NAV_ITEMS.map((item, i) => (
                <li key={item.id}>
                  <TransitionLink
                    to={sectionHref(item.id)}
                    className="nav__link"
                    aria-current={active === item.id ? "location" : undefined}
                  >
                    <sup>0{i + 1}</sup>
                    {item.label}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="nav__actions">
            <a className="nav__resume" href={profile.resume.href} target="_blank" rel="noopener">
              Résumé
            </a>
            <TransitionLink to={sectionHref("contact")} className="nav__cta" data-magnetic="">
              Let’s talk
            </TransitionLink>
            <button
              ref={toggle}
              type="button"
              className="nav__toggle"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((o) => !o)}
            >
              <span className="nav__toggle-text">{open ? "Close" : "Menu"}</span>
              <span className="nav__burger" data-open={open} aria-hidden="true">
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Outside <header>: a backdrop-filter there would trap this position: fixed layer. */}
      <div id="mobile-menu" ref={menu} className="mobile-menu" data-theme="dark" aria-hidden={!open}>
        <nav aria-label="Mobile" className="container">
          <ul>
            {NAV_ITEMS.map((item, i) => (
              <li key={item.id}>
                <TransitionLink to={sectionHref(item.id)} className="mobile-menu__link" onClick={close}>
                  <span>
                    <sup>0{i + 1}</sup>
                    {item.label}
                  </span>
                </TransitionLink>
              </li>
            ))}
          </ul>
          <div className="mobile-menu__foot">
            <a className="btn btn--solid" href={profile.resume.href} target="_blank" rel="noopener">
              Résumé (PDF)
            </a>
            <a className="btn btn--line" href={`mailto:${profile.email}`}>
              Email me
            </a>
          </div>
        </nav>
      </div>
    </>
  );
}
