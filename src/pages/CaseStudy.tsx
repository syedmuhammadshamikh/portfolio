import { useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import { detailSections, getProject, projects } from "../content/projects";
import { profile } from "../content/profile";
import { BrowserFrame } from "../components/BrowserFrame";
import { ArrowLeft, ArrowRight } from "../components/Icons";
import { Illustration } from "../components/Illustrations";
import { ProjectLinks, StackList } from "../components/ProjectBits";
import { MQ, SplitText, finishIfStalled, gsap, useGSAP } from "../lib/gsap";
import { useReveals } from "../lib/reveals";
import { TransitionLink } from "../lib/transition";
import { NotFound } from "./NotFound";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const pad = (n: number) => String(n).padStart(2, "0");

export function CaseStudy() {
  const { slug = "" } = useParams();
  const project = getProject(slug);
  const root = useRef<HTMLElement>(null);
  useReveals(root, [slug]);

  useEffect(() => {
    if (project) document.title = `${project.name} — case study · ${profile.displayName}`;
  }, [project]);

  useGSAP(
    () => {
      if (!project) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const title = SplitText.create(".cs-title", { type: "words,chars", mask: "words" });
        const intro = gsap
          .timeline({ delay: 0.35 })
          .from(title.chars, { yPercent: 115, stagger: 0.025, duration: 1.2 })
          .from(".cs-reveal", { y: 30, autoAlpha: 0, stagger: 0.08, duration: 1 }, 0.3);

        // The cover opens from a framed card to full bleed as it scrolls into place.
        gsap.fromTo(
          ".cs-cover__clip",
          { clipPath: "inset(6% 8% 6% 8% round 20px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 0px)",
            ease: "none",
            scrollTrigger: { trigger: ".cs-cover", start: "top 85%", end: "center center", scrub: true },
          },
        );
        gsap.fromTo(
          ".cs-cover__clip img, .cs-cover__clip .ill",
          { scale: 1.15 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: ".cs-cover", start: "top bottom", end: "center center", scrub: true },
          },
        );
        // Reading progress in the contents rail.
        gsap.fromTo(
          ".cs-toc__progress i",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            transformOrigin: "50% 0%",
            scrollTrigger: { trigger: ".cs-body", start: "top 30%", end: "bottom 70%", scrub: true },
          },
        );
        const stopWatchdog = finishIfStalled(intro);
        return () => {
          stopWatchdog();
          title.revert();
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [slug], revertOnUpdate: true },
  );

  if (!project) return <NotFound />;

  const sections = detailSections(project);
  const images = project.visual.kind === "screens" ? project.visual.images : [];
  const used = new Set(sections.map((s) => s.figure).filter((f): f is number => f !== undefined));
  const extra = images.filter((_, i) => !used.has(i) && i !== 0);
  const index = projects.indexOf(project);
  const next = projects[(index + 1) % projects.length]!;

  return (
    <article ref={root} className="cs" aria-labelledby="cs-title">
      <header className="cs-hero" data-theme="light">
        <div className="container">
          <TransitionLink to="/#work" label="Selected work" className="cs-back">
            <ArrowLeft />
            All work
          </TransitionLink>
          <p className="eyebrow cs-reveal">
            Case study · {pad(index + 1)} / {pad(projects.length)}
          </p>
          <h1 id="cs-title" className="cs-title">
            {project.name}
          </h1>
          <p className="cs-summary cs-reveal">{project.summary}</p>
          <dl className="cs-meta cs-reveal">
            <div>
              <dt className="eyebrow">Category</dt>
              <dd>{project.category}</dd>
            </div>
            <div>
              <dt className="eyebrow">Context</dt>
              <dd>{project.context}</dd>
            </div>
            <div>
              <dt className="eyebrow">Status</dt>
              <dd>
                <span className="status" data-status={project.status}>
                  {project.status}
                </span>
                {project.year && <span className="cs-year"> · {project.year}</span>}
              </dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="cs-cover" data-theme="light">
        <div className="cs-cover__clip">
          {images[0] ? (
            <BrowserFrame image={images[0]} label="EduManage · demo data" priority />
          ) : (
            project.visual.kind === "illustration" && (
              <Illustration variant={project.visual.variant} label={`Illustration of ${project.name}`} />
            )
          )}
        </div>
        {images[0]?.caption && <p className="cs-caption container">{images[0].caption}</p>}
      </div>

      <div className="cs-main" data-theme="light">
        <div className="container cs-layout">
          <nav className="cs-toc" aria-label="Case study sections">
            <p className="eyebrow">Contents</p>
            <div className="cs-toc__wrap">
              <span className="cs-toc__progress" aria-hidden="true">
                <i />
              </span>
              <ol>
                {sections.map((s, i) => (
                  <li key={s.heading}>
                    <a href={`#${slugify(s.heading)}`}>
                      <span>{pad(i + 1)}</span>
                      {s.heading}
                    </a>
                  </li>
                ))}
                <li>
                  <a href="#stack">
                    <span>{pad(sections.length + 1)}</span>
                    Stack & links
                  </a>
                </li>
              </ol>
            </div>
          </nav>

          <div className="cs-body">
            {sections.map((section, i) => (
              <section key={section.heading} className="cs-section" aria-labelledby={slugify(section.heading)}>
                <p className="cs-section__num eyebrow">{pad(i + 1)}</p>
                <h2 id={slugify(section.heading)} className="cs-section__title" data-reveal="words">
                  {section.heading}
                </h2>
                <div className="cs-prose">
                  {section.body.map((p) => (
                    <p key={p.slice(0, 32)} data-reveal="lines">
                      {p}
                    </p>
                  ))}
                </div>
                {section.bullets && (
                  <ul className="cs-bullets" data-reveal="stagger">
                    {section.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
                {section.figure !== undefined && section.figure !== 0 && images[section.figure] && (
                  <figure className="cs-figure">
                    <div data-reveal="clip">
                      <BrowserFrame image={images[section.figure]!} label="EduManage · demo data" />
                    </div>
                    {images[section.figure]!.caption && <figcaption>{images[section.figure]!.caption}</figcaption>}
                  </figure>
                )}
              </section>
            ))}

            <section className="cs-section" aria-labelledby="stack">
              <p className="cs-section__num eyebrow">{pad(sections.length + 1)}</p>
              <h2 id="stack" className="cs-section__title" data-reveal="words">
                Stack & links
              </h2>
              <div data-reveal="up">
                <StackList stack={project.stack} />
                <ProjectLinks project={project} explore={false} />
              </div>
            </section>
          </div>
        </div>

        {extra.length > 0 && (
          <section className="cs-gallery container" aria-labelledby="more-screens">
            <h2 id="more-screens" className="eyebrow">
              More screens
            </h2>
            <div className="cs-gallery__grid" data-reveal="stagger">
              {extra.map((img) => (
                <figure key={img.src}>
                  <BrowserFrame image={img} />
                  {img.caption && <figcaption>{img.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </section>
        )}
      </div>

      <TransitionLink
        to={`/work/${next.slug}`}
        label={next.name}
        className="cs-next"
        data-theme="dark"
        data-cursor="Next"
      >
        <span className="container cs-next__inner">
          <span className="eyebrow">Next project</span>
          <span className="cs-next__title">
            {next.name}
            <ArrowRight />
          </span>
          <span className="cs-next__summary">{next.summary}</span>
        </span>
      </TransitionLink>
    </article>
  );
}
