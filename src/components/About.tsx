import { Fragment, useRef } from "react";
import { about, profile } from "../content/profile";
import { MQ, gsap, useGSAP } from "../lib/gsap";
import { Download } from "./Icons";

/** Splits the lead so the configured phrases can carry a highlight that scroll draws in. */
function Lead({ text, marks }: { text: string; marks: readonly string[] }) {
  const pattern = new RegExp(`(${marks.map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`);
  return (
    <>
      {text.split(pattern).map((part, i) =>
        marks.includes(part) ? (
          <mark key={i} className="hl">
            {part}
          </mark>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

export function About() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        // Highlights draw across their phrase as the statement passes the middle of the screen.
        gsap.utils.toArray<HTMLElement>(".hl").forEach((mark, i) => {
          gsap.fromTo(
            mark,
            { backgroundSize: "0% 100%" },
            {
              backgroundSize: "100% 100%",
              ease: "none",
              scrollTrigger: { trigger: mark, start: `top ${78 - i * 6}%`, end: `top ${52 - i * 6}%`, scrub: true },
            },
          );
        });
        gsap.from(".glance__row", {
          x: -24,
          opacity: 0,
          stagger: 0.07,
          duration: 0.9,
          scrollTrigger: { trigger: ".glance", start: "top 80%", once: true },
        });
        gsap.from(".principle", {
          y: 60,
          rotate: (i: number) => (i - 1) * 2.5,
          opacity: 0,
          stagger: 0.12,
          duration: 1.2,
          scrollTrigger: { trigger: ".principles", start: "top 85%", once: true },
        });
      });
      mm.add(MQ.desktop, () => {
        gsap.utils.toArray<HTMLElement>(".principle__num").forEach((num) => {
          gsap.fromTo(
            num,
            { yPercent: 30 },
            {
              yPercent: -30,
              ease: "none",
              scrollTrigger: { trigger: num, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="about" className="about" data-theme="light" aria-labelledby="about-title">
      <div className="container">
        <p className="eyebrow section-index">
          <span>§ 04</span> About
        </p>
        <h2 id="about-title" className="about__lead">
          <Lead text={about.lead} marks={about.highlights} />
        </h2>

        <div className="about__grid">
          <aside className="glance" aria-label="At a glance">
            <p className="eyebrow glance__title">At a glance</p>
            <dl>
              {about.glance.map((g) => (
                <div className="glance__row" key={g.label}>
                  <dt>{g.label}</dt>
                  <dd>
                    <strong>{g.value}</strong>
                    <span>{g.note}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <a
              className="btn btn--line btn--small glance__cta"
              href={profile.resume.href}
              target="_blank"
              rel="noopener"
            >
              <Download data-nudge="down" />
              Download résumé
            </a>
          </aside>

          <div className="about__prose">
            {about.paragraphs.map((p) => (
              <p key={p.slice(0, 24)} data-reveal="lines">
                {p}
              </p>
            ))}
          </div>
        </div>

        <ol className="principles" aria-label="How I work">
          {about.principles.map((pr, i) => (
            <li className="principle" key={pr.title}>
              <span className="principle__num" aria-hidden="true">
                0{i + 1}
              </span>
              <h3 className="principle__title">{pr.title}</h3>
              <p>{pr.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
