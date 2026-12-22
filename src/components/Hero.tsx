import { useRef } from "react";
import { profile } from "../content/profile";
import { projects } from "../content/projects";
import { MQ, SplitText, finishIfStalled, gsap, useGSAP } from "../lib/gsap";
import { TransitionLink } from "../lib/transition";
import { BrowserFrame } from "./BrowserFrame";
import { HeroField } from "./HeroField";
import { ArrowDown, ArrowRight, Download } from "./Icons";

/** What the rotating line cycles through — each one is backed by a project below. */
const BUILDS = ["typed React interfaces.", "Spring Boot & Node APIs.", "PostgreSQL data models.", "multi-tenant SaaS."];

/** Facts pinned around the preview. Each is checked against the EduManage codebase. */
const CHIPS = [
  { text: "JWT + rotating refresh tokens", depth: 1.4, pos: "chip--a" },
  { text: "school_id on every query", depth: 2, pos: "chip--b" },
  { text: "16 REST controllers", depth: 1, pos: "chip--c" },
];

const edumanage = projects.find((p) => p.slug === "edumanage");
const shots = edumanage?.visual.kind === "screens" ? edumanage.visual.images : [];

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Entrance: one timeline; every control is usable from the first frame.
      mm.add(MQ.motion, () => {
        const name = SplitText.create(".hero__name-line", { type: "words,chars", mask: "words" });
        const tl = gsap.timeline({ defaults: { ease: "expo.out", duration: 1.2 } });
        tl.from(".hero__field", { autoAlpha: 0, duration: 1.8 }, 0)
          .from(".hero__meta > *", { y: 16, autoAlpha: 0, stagger: 0.08, duration: 0.9 }, 0.05)
          .from(".hero__given", { y: 16, autoAlpha: 0, duration: 0.9 }, 0.1)
          .from(name.chars, { yPercent: 115, stagger: 0.03, duration: 1.3 }, 0.15)
          .from(".hero__role", { y: 24, autoAlpha: 0 }, 0.55)
          .from(".hero__intro", { y: 24, autoAlpha: 0 }, 0.65)
          .from(".hero__ctas > *", { y: 24, autoAlpha: 0, stagger: 0.07 }, 0.75)
          .from(
            ".showcase__card",
            {
              y: 120,
              rotateX: 28,
              scale: 0.9,
              autoAlpha: 0,
              stagger: 0.12,
              duration: 1.6,
              transformOrigin: "50% 100%",
            },
            0.35,
          )
          .from(".chip--float", { scale: 0.6, autoAlpha: 0, stagger: 0.1, ease: "back.out(2)", duration: 0.8 }, 1.1)
          .from(".showcase__caption", { y: 12, autoAlpha: 0, duration: 0.8 }, 1.2)
          .from(".hero__foot > *", { autoAlpha: 0, duration: 0.8 }, 1.2);

        // "…building ___" cycles twice, then rests on the first entry. No endless motion.
        const count = BUILDS.length;
        const rotate = gsap.timeline({ delay: 2.4, repeat: 1 });
        for (let i = 1; i < count; i++) {
          rotate.to(
            ".hero__rotator-track",
            { yPercent: (-100 * i) / count, duration: 0.7, ease: "expo.inOut" },
            "+=1.6",
          );
        }
        rotate.to(".hero__rotator-track", { yPercent: 0, duration: 0.9, ease: "expo.inOut" }, "+=1.6");

        const stopWatchdog = finishIfStalled(tl);

        return () => {
          stopWatchdog();
          name.revert();
        };
      });

      // Desktop: the preview tilts toward the pointer, chips float at different depths,
      // and on scroll the cover separates — the preview lifts away faster than the type.
      mm.add(MQ.desktop, () => {
        const stage = root.current!.querySelector<HTMLElement>(".showcase__stage");
        if (!stage) return;
        const rx = gsap.quickTo(stage, "rotateX", { duration: 0.8, ease: "power3" });
        const ry = gsap.quickTo(stage, "rotateY", { duration: 0.8, ease: "power3" });
        const chips = gsap.utils.toArray<HTMLElement>(".chip--float").map((el) => ({
          depth: Number(el.dataset.depth ?? 1),
          x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3" }),
          y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3" }),
        }));
        const onMove = (e: PointerEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          ry(nx * 14);
          rx(-ny * 10);
          chips.forEach((c) => {
            c.x(nx * 26 * c.depth);
            c.y(ny * 20 * c.depth);
          });
        };
        window.addEventListener("pointermove", onMove, { passive: true });

        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 },
          })
          .to(".showcase", { yPercent: -16, scale: 0.94 }, 0)
          .to(".hero__copy", { yPercent: -8 }, 0)
          .to(".hero__field", { autoAlpha: 0.3 }, 0);

        return () => window.removeEventListener("pointermove", onMove);
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="hero" data-theme="light" aria-labelledby="hero-name">
      <HeroField />

      <div className="container hero__inner">
        <div className="hero__meta">
          <p className="eyebrow">
            {profile.title} <span aria-hidden="true">·</span> {profile.location}
          </p>
          {profile.availability && (
            <p className="hero__availability">
              <span className="hero__pulse" aria-hidden="true" />
              {profile.availability}
            </p>
          )}
        </div>

        <div className="hero__grid">
          <div className="hero__copy">
            <p className="hero__given eyebrow">{profile.givenName}</p>
            <h1 id="hero-name" className="hero__name">
              <span className="hero__name-line" aria-hidden="true">
                Shamikh
              </span>
              <span className="hero__name-line hero__name-line--accent" aria-hidden="true">
                ul Amin.
              </span>
              <span className="sr-only">
                {profile.fullName}, {profile.title}
              </span>
            </h1>

            <p className="hero__role">
              <span className="sr-only">Full-stack developer building {BUILDS.join(" ")}</span>
              <span aria-hidden="true">Full-stack developer building</span>{" "}
              <span className="hero__rotator" aria-hidden="true">
                <span className="hero__rotator-track">
                  {BUILDS.map((b) => (
                    <span className="hero__rotator-word" key={b}>
                      {b}
                    </span>
                  ))}
                </span>
              </span>
            </p>

            <p className="hero__intro">{profile.intro}</p>

            <div className="hero__ctas">
              <a className="btn btn--solid" href="#work" data-magnetic="" data-cursor="Explore">
                Explore Selected Work
                <ArrowDown data-nudge="down" />
              </a>
              <a className="btn btn--line" href="#contact" data-magnetic="">
                Get in Touch
                <ArrowRight data-nudge="right" />
              </a>
            </div>
          </div>

          {shots[0] && (
            <figure className="showcase">
              <div className="showcase__stage">
                {shots[1] && (
                  <div className="showcase__card showcase__card--back" aria-hidden="true">
                    <BrowserFrame image={{ ...shots[1], alt: "" }} label="Fees" priority />
                  </div>
                )}
                <div className="showcase__card showcase__card--front">
                  <BrowserFrame image={shots[0]} label="EduManage · demo data" priority />
                </div>
                {CHIPS.map((c) => (
                  <span key={c.text} className={`chip--float ${c.pos}`} data-depth={c.depth} aria-hidden="true">
                    <i />
                    {c.text}
                  </span>
                ))}
              </div>
              <figcaption className="showcase__caption">
                <span>
                  <strong>EduManage</strong> — multi-tenant school platform · Spring Boot, PostgreSQL, React
                </span>
                <TransitionLink to="/work/edumanage" label="EduManage" className="text-link" data-cursor="Read">
                  Case study
                </TransitionLink>
              </figcaption>
            </figure>
          )}
        </div>

        <div className="hero__foot">
          <a className="hero__scroll" href="#approach">
            <span className="hero__scroll-line" aria-hidden="true">
              <i />
            </span>
            <span className="eyebrow">Scroll to explore</span>
          </a>
          <a className="btn btn--bare" href={profile.resume.href} target="_blank" rel="noopener">
            <Download data-nudge="down" />
            Résumé <small>{profile.resume.meta}</small>
          </a>
        </div>
      </div>
    </section>
  );
}
