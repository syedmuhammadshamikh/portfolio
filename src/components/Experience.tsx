import { useRef } from "react";
import { experience, milestones } from "../content/profile";
import { MQ, gsap, useGSAP } from "../lib/gsap";

/**
 * Career story in two parts: a milestone track whose line is drawn by scroll (each stop
 * lights up as the line reaches it), then a card per role.
 */
export function Experience() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ desktop: MQ.desktop, compact: MQ.compact }, (ctx) => {
        const { desktop } = ctx.conditions as { desktop: boolean };
        const stops = gsap.utils.toArray<HTMLElement>(".track__stop");
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: ".track", start: "top 75%", end: "bottom 45%", scrub: 0.5 },
        });
        tl.fromTo(
          ".track__fill",
          desktop ? { scaleX: 0 } : { scaleY: 0 },
          { ...(desktop ? { scaleX: 1 } : { scaleY: 1 }), duration: stops.length },
          0,
        );
        stops.forEach((stop, i) => {
          tl.fromTo(stop, { "--lit": 0 }, { "--lit": 1, duration: 0.3 }, i + 0.2).from(
            stop.querySelectorAll(".track__when, .track__title, .track__note"),
            { y: 14, opacity: 0, stagger: 0.05, duration: 0.5 },
            i + 0.2,
          );
        });

        gsap.utils.toArray<HTMLElement>(".role").forEach((role) => {
          gsap.from(role, {
            y: 60,
            opacity: 0,
            duration: 1.1,
            scrollTrigger: { trigger: role, start: "top 85%", once: true },
          });
          gsap.from(role.querySelectorAll(".role__points li"), {
            x: -16,
            opacity: 0,
            stagger: 0.05,
            duration: 0.7,
            scrollTrigger: { trigger: role, start: "top 70%", once: true },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="experience" className="xp" data-theme="light" aria-labelledby="xp-title">
      <div className="container">
        <header className="xp__head">
          <p className="eyebrow section-index">
            <span>§ 05</span> Experience
          </p>
          <h2 id="xp-title" className="xp__title" data-reveal="words">
            Four years, <em>two teams.</em>
          </h2>
          <p className="xp__lede" data-reveal="up">
            From client WordPress builds to React product work, and full-stack systems of my own on the side.
          </p>
        </header>

        <div className="track">
          <span className="track__line" aria-hidden="true">
            <span className="track__fill" />
          </span>
          <ol className="track__list" aria-label="Career milestones">
            {milestones.map((m) => (
              <li className="track__stop" key={m.when + m.title}>
                <span className="track__dot" aria-hidden="true" />
                <span className="track__when">{m.when}</span>
                <span className="track__title">{m.title}</span>
                <span className="track__note">{m.note}</span>
              </li>
            ))}
          </ol>
        </div>

        <ol className="roles">
          {experience.map((role) => {
            const current = role.end === "Present";
            return (
              <li className="role" key={role.company} data-current={current}>
                <div className="role__meta">
                  {current && <span className="role__badge">Current</span>}
                  <p className="role__dates">
                    <time>{role.start}</time> — <time>{role.end}</time>
                  </p>
                  <h3 className="role__title">{role.title}</h3>
                  <p className="role__company">{role.company}</p>
                  <p className="role__where">{role.location}</p>
                </div>
                <div className="role__body">
                  <ul className="role__points">
                    {role.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                  <div className="role__stack">
                    {role.stack.map((s) => (
                      <span className="tag" key={s}>
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
