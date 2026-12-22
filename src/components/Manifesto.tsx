import { useRef } from "react";
import { facts, profile } from "../content/profile";
import { MQ, SplitText, gsap, useGSAP } from "../lib/gsap";

/** A single statement that "reads itself" as you scroll: words light up in order. */
export function Manifesto() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ desktop: MQ.desktop, compact: MQ.compact }, (ctx) => {
        const { desktop } = ctx.conditions as { desktop: boolean };
        const split = SplitText.create(".manifesto__text", { type: "words", wordsClass: "manifesto__word" });
        gsap.fromTo(
          split.words,
          { opacity: 0.16 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: desktop
              ? { trigger: root.current, start: "top top", end: "+=140%", scrub: 0.5, pin: true }
              : { trigger: ".manifesto__text", start: "top 80%", end: "bottom 45%", scrub: 0.5 },
          },
        );
        gsap.from(".facts__item", {
          y: 40,
          autoAlpha: 0,
          stagger: 0.08,
          duration: 1,
          scrollTrigger: { trigger: ".facts", start: "top 92%", once: true },
        });
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="approach" className="manifesto" data-theme="light" aria-labelledby="approach-title">
      <div className="container manifesto__inner">
        <h2 id="approach-title" className="eyebrow section-index">
          <span>§ 00</span> Approach
        </h2>
        <p className="manifesto__text">{profile.manifesto}</p>
        <dl className="facts">
          {facts.map((f) => (
            <div className="facts__item" key={f.label}>
              <dt className="eyebrow">{f.label}</dt>
              <dd>
                <span className="facts__value">{f.value}</span>
                <span className="facts__note">{f.note}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
