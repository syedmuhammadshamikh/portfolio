import { useEffect, useRef, useState } from "react";
import { profile } from "../content/profile";
import { MQ, SplitText, gsap, useGSAP } from "../lib/gsap";
import { ArrowUpRight, Check, Copy, Download } from "./Icons";

/** The finale: a navy band rises up as a card and opens to full width; a light follows the pointer. */
export function Contact() {
  const root = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState<"idle" | "done" | "failed">("idle");
  const timer = useRef<number>();

  useEffect(() => () => clearTimeout(timer.current), []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          root.current,
          { clipPath: "inset(0% 4% 0% 4% round 40px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 0px)",
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 20%", scrub: true },
          },
        );
        const split = SplitText.create(".contact__title", { type: "words,chars", mask: "words" });
        gsap.from(split.chars, {
          yPercent: 115,
          stagger: 0.018,
          duration: 1.1,
          scrollTrigger: { trigger: ".contact__title", start: "top 80%", once: true },
        });
        gsap.from(".contact__lede, .contact__email, .contact__card", {
          y: 40,
          opacity: 0,
          stagger: 0.08,
          duration: 1,
          scrollTrigger: { trigger: ".contact__email", start: "top 92%", once: true },
        });
        return () => split.revert();
      });

      // Desktop: a soft cobalt light tracks the pointer across the band.
      mm.add(MQ.desktop, () => {
        const el = root.current!;
        const setX = gsap.quickTo(el, "--mx", { duration: 0.9, ease: "power3" });
        const setY = gsap.quickTo(el, "--my", { duration: 0.9, ease: "power3" });
        const onMove = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          setX(((e.clientX - r.left) / r.width) * 100);
          setY(((e.clientY - r.top) / r.height) * 100);
        };
        el.addEventListener("pointermove", onMove);
        return () => el.removeEventListener("pointermove", onMove);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied("done");
    } catch {
      setCopied("failed");
    }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied("idle"), 2400);
  };

  const links = [
    { label: "LinkedIn", href: profile.linkedin, note: "in/syed-muhammad-shamikh-ul-amin", download: false },
    { label: "GitHub", href: profile.github, note: "@syedmuhammadshamikh", download: false },
    { label: "Résumé", href: profile.resume.href, note: profile.resume.meta, download: true },
  ];

  return (
    <section ref={root} id="contact" className="contact" data-theme="dark" aria-labelledby="contact-title">
      <div className="contact__glow" aria-hidden="true" />
      <div className="container contact__inner">
        <p className="eyebrow section-index">
          <span>§ 06</span> Contact
        </p>
        <h2 id="contact-title" className="contact__title">
          Let’s build something <em>reliable.</em>
        </h2>
        <p className="contact__lede">
          Hiring for a full-stack or frontend role? Email is the fastest way to reach me. Based in {profile.location} (
          {profile.timezone}).
        </p>

        <div className="contact__email">
          <a className="contact__address" href={`mailto:${profile.email}`} data-magnetic="" data-cursor="Write">
            {profile.email}
            <ArrowUpRight />
          </a>
          <button type="button" className="btn btn--line btn--small" onClick={copy}>
            {copied === "done" ? <Check /> : <Copy />}
            {copied === "done" ? "Copied" : copied === "failed" ? "Copy failed — select it instead" : "Copy address"}
          </button>
          <span className="sr-only" role="status">
            {copied === "done" ? "Email address copied to clipboard" : ""}
          </span>
        </div>

        <ul className="contact__cards">
          {links.map((l) => (
            <li key={l.label}>
              <a
                href={l.href}
                target="_blank"
                rel={l.download ? "noopener" : "noopener noreferrer"}
                className="contact__card"
              >
                <span className="contact__card-label">{l.label}</span>
                <span className="contact__card-note">{l.note}</span>
                <span className="contact__card-icon" aria-hidden="true">
                  {l.download ? <Download /> : <ArrowUpRight />}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer" data-theme="dark">
      <div className="container footer__inner">
        <p>
          © {new Date().getFullYear()} {profile.fullName}
        </p>
        <p>Designed and built by me — React, TypeScript and GSAP.</p>
        <button type="button" className="text-link" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          Back to top ↑
        </button>
      </div>
    </footer>
  );
}
