import { useRef } from "react";
import { projects } from "../content/projects";
import type { Project } from "../content/types";
import { MQ, ScrollTrigger, SplitText, gsap, useGSAP } from "../lib/gsap";
import { BrowserFrame } from "./BrowserFrame";
import { ArrowRight } from "./Icons";
import { ProjectLinks, ProjectVisual } from "./ProjectBits";

/** Each panel gets its own composition so the gallery doesn't read as five identical cards. */
const LAYOUTS = ["lead", "mirror", "stacked", "mirror", "stacked"] as const;

function Panel({ project, index }: { project: Project; index: number }) {
  const layout = LAYOUTS[index % LAYOUTS.length];
  const images = project.visual.kind === "screens" ? project.visual.images : [];
  const tech = Object.values(project.stack).flat().slice(0, 6);
  return (
    <article className="panel" data-layout={layout} aria-labelledby={`p-${project.slug}`}>
      <span className="panel__num" aria-hidden="true">
        {String(index + 1).padStart(2, "0")}
      </span>

      <div className="panel__text">
        <div className="panel__meta">
          <span className="eyebrow">{project.category}</span>
          <span className="status" data-status={project.status}>
            {project.status}
          </span>
        </div>
        <h3 id={`p-${project.slug}`} className="panel__title">
          {project.name}
        </h3>
        <p className="panel__summary">{project.summary}</p>
        <dl className="panel__facts">
          <div>
            <dt className="eyebrow">Problem</dt>
            <dd>{project.problem}</dd>
          </div>
          <div>
            <dt className="eyebrow">My role</dt>
            <dd>{project.contribution}</dd>
          </div>
        </dl>
        <ul className="panel__tech" aria-label="Technologies">
          {tech.map((t) => (
            <li className="tag" key={t}>
              {t}
            </li>
          ))}
        </ul>
        <ProjectLinks project={project} />
      </div>

      <div className="panel__visual">
        <div className="panel__visual-inner">
          <ProjectVisual project={project} priority={index === 0} />
        </div>
        {images[1] && (
          <div className="panel__float" aria-hidden="true">
            <BrowserFrame image={{ ...images[1], alt: "" }} label="Fees module" />
          </div>
        )}
      </div>
    </article>
  );
}

export function WorkGallery() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Desktop: pin the section and translate the track sideways as you scroll down.
      mm.add(MQ.desktop, () => {
        const section = root.current!;
        const rail = track.current!;
        section.classList.add("is-horizontal");
        const distance = () => rail.scrollWidth - window.innerWidth;
        const counter = section.querySelector<HTMLElement>(".work__count-now")!;
        const panels = gsap.utils.toArray<HTMLElement>(".panel", section);

        const scroll = gsap.to(rail, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            // Exact (not smoothed) scrub: panel triggers ride this tween via containerAnimation and
            // only re-evaluate on scroll, so a lagging track would leave reveals half-finished.
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const n = Math.min(panels.length, Math.max(1, Math.round(self.progress * panels.length + 0.4)));
              counter.textContent = String(n).padStart(2, "0");
            },
          },
        });
        gsap.to(".work__bar i", {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: section, start: "top top", end: () => `+=${distance()}`, scrub: true },
        });

        // Intro panel: the heading slides out of the way faster than the track.
        gsap.to(".work__intro-title", {
          xPercent: -12,
          ease: "none",
          scrollTrigger: { trigger: section, start: "top top", end: () => `+=${window.innerWidth}`, scrub: true },
        });

        const splits: SplitText[] = [];
        panels.forEach((panel) => {
          const along = { containerAnimation: scroll, trigger: panel };
          gsap.fromTo(
            panel.querySelector(".panel__visual-inner"),
            { clipPath: "inset(0% 0% 0% 100%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              ease: "none",
              scrollTrigger: { ...along, start: "left 100%", end: "left 30%", scrub: true },
            },
          );
          gsap.fromTo(
            panel.querySelector(".panel__visual-inner img, .panel__visual-inner .ill"),
            { xPercent: -8, scale: 1.12 },
            {
              xPercent: 8,
              scale: 1.12,
              ease: "none",
              scrollTrigger: { ...along, start: "left right", end: "right left", scrub: true },
            },
          );
          gsap.fromTo(
            panel.querySelector(".panel__num"),
            { xPercent: 60 },
            {
              xPercent: -60,
              ease: "none",
              scrollTrigger: { ...along, start: "left right", end: "right left", scrub: true },
            },
          );
          const float = panel.querySelector(".panel__float");
          if (float) {
            gsap.fromTo(
              float,
              { yPercent: 40, xPercent: 20 },
              {
                yPercent: -10,
                xPercent: -10,
                ease: "none",
                scrollTrigger: { ...along, start: "left right", end: "right left", scrub: true },
              },
            );
          }
          const title = SplitText.create(panel.querySelector(".panel__title"), { type: "words,chars", mask: "words" });
          splits.push(title);
          gsap
            .timeline({ scrollTrigger: { ...along, start: "left 62%", toggleActions: "play none none reverse" } })
            .from(title.chars, { yPercent: 110, stagger: 0.018, duration: 0.9 })
            .from(
              panel.querySelectorAll(".panel__meta, .panel__summary, .panel__facts, .panel__tech, .project-links"),
              {
                y: 30,
                // opacity, not autoAlpha: hidden links would drop out of the tab order.
                opacity: 0,
                stagger: 0.06,
                duration: 0.8,
              },
              0.2,
            );
        });

        // Keyboard users tabbing into an off-screen panel: the browser would scroll the clipped
        // viewport sideways, so undo that and instead move the page to where the panel is in view.
        // Deferred a task because the browser's own focus scrolling runs right after focusin.
        const viewport = section.querySelector<HTMLElement>(".work__viewport")!;
        const keepFlush = () => {
          if (viewport.scrollLeft) viewport.scrollLeft = 0;
        };
        let timer = 0;
        const onFocus = (e: FocusEvent) => {
          const panel = (e.target as HTMLElement).closest<HTMLElement>(".panel, .work__intro");
          const st = scroll.scrollTrigger;
          if (!panel || !st) return;
          clearTimeout(timer);
          timer = window.setTimeout(() => {
            keepFlush();
            const progress = gsap.utils.clamp(0, 1, panel.offsetLeft / distance());
            window.scrollTo({ top: st.start + progress * (st.end - st.start), behavior: "instant" as ScrollBehavior });
          });
        };
        section.addEventListener("focusin", onFocus);
        viewport.addEventListener("scroll", keepFlush);

        return () => {
          clearTimeout(timer);
          section.removeEventListener("focusin", onFocus);
          viewport.removeEventListener("scroll", keepFlush);
          splits.forEach((s) => s.revert());
          section.classList.remove("is-horizontal");
          gsap.set(rail, { clearProps: "transform" });
        };
      });

      // Phones and tablets: panels stack vertically and reveal on arrival.
      mm.add(MQ.compact, () => {
        gsap.utils.toArray<HTMLElement>(".panel", root.current).forEach((panel) => {
          gsap.fromTo(
            panel.querySelector(".panel__visual-inner"),
            { clipPath: "inset(18% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.2,
              ease: "expo.out",
              scrollTrigger: { trigger: panel, start: "top 85%", once: true },
            },
          );
          gsap.from(panel.querySelectorAll(".panel__title, .panel__summary"), {
            y: 30,
            autoAlpha: 0,
            stagger: 0.08,
            duration: 0.9,
            scrollTrigger: { trigger: panel, start: "top 75%", once: true },
          });
        });
      });

      // Images load after layout; re-measure the track once they do.
      const imgs = root.current!.querySelectorAll("img");
      const refresh = () => ScrollTrigger.refresh();
      imgs.forEach((img) => img.addEventListener("load", refresh, { once: true }));

      return () => {
        imgs.forEach((img) => img.removeEventListener("load", refresh));
        mm.revert();
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} id="work" className="work" data-theme="dark" aria-labelledby="work-title">
      <div className="work__viewport">
        <div ref={track} className="work__track">
          <header className="work__intro">
            <p className="eyebrow section-index">
              <span>§ 02</span> Selected work
            </p>
            <h2 id="work-title" className="work__intro-title">
              Selected
              <br />
              <em>work</em>
            </h2>
            <p className="work__intro-text">
              {projects.length} projects, each with the decision that shaped it. Real screenshots where the code is mine
              to show; clearly marked illustrations where it isn’t.
            </p>
            <p className="work__hint eyebrow" aria-hidden="true">
              Keep scrolling <ArrowRight />
            </p>
          </header>
          {projects.map((p, i) => (
            <Panel key={p.slug} project={p} index={i} />
          ))}
        </div>
        <div className="work__hud" aria-hidden="true">
          <span className="work__count">
            <span className="work__count-now">01</span> / {String(projects.length).padStart(2, "0")}
          </span>
          <span className="work__bar">
            <i />
          </span>
        </div>
      </div>
    </section>
  );
}
