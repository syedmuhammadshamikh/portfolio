import { useRef } from "react";
import { MQ, gsap, useGSAP } from "../lib/gsap";
import { TransitionLink } from "../lib/transition";
import { Play } from "./Icons";

/**
 * Figure 1: one request through EduManage, told in five steps. On desktop the section pins
 * and scroll drives the packet; elsewhere it plays once on arrival and can be replayed.
 * Without motion it is simply a numbered list next to the finished diagram.
 */
const NODES = [
  { name: "Client", tech: "React + TypeScript", meta: "TanStack Query · Axios" },
  { name: "Auth filter", tech: "Spring Security", meta: "JWT · sid claim → TenantContext" },
  { name: "Service layer", tech: "Spring Boot 3", meta: "@PreAuthorize · tenant-scoped" },
  { name: "PostgreSQL", tech: "Flyway schema", meta: "school_id on every table" },
] as const;

const STEPS = [
  {
    title: "The request carries a token, not a tenant.",
    body: "The browser asks for students. It never says which school — it only sends a signed JWT.",
    log: ["→", "GET /api/students  Bearer eyJhbGci…"],
  },
  {
    title: "The filter decides who you are.",
    body: "Spring Security verifies the token and copies the school id from its sid claim into a request-scoped TenantContext.",
    log: ["✓", "JWT verified · sid=12 → TenantContext"],
  },
  {
    title: "The service decides what you may do.",
    body: "Roles are checked on the server with @PreAuthorize, and every service reads the tenant from one helper.",
    log: ["✓", "hasRole('SCHOOL_ADMIN') · scope = 12"],
  },
  {
    title: "The schema refuses to mix schools.",
    body: "Every query is filtered by school_id, and uniqueness is enforced per tenant — UNIQUE (school_id, admission_no).",
    log: ["→", "SELECT … FROM students WHERE school_id = 12"],
  },
  {
    title: "Only that school’s rows come back.",
    body: "The UI never had to be trusted. That decision is the foundation the rest of the platform is built on.",
    log: ["←", "200 OK · school 12’s rows only"],
  },
] as const;

export function RequestFlow() {
  const root = useRef<HTMLElement>(null);
  const timeline = useRef<gsap.core.Timeline>();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ desktop: MQ.desktop, compact: MQ.compact }, (ctx) => {
        const { desktop } = ctx.conditions as { desktop: boolean };
        const q = gsap.utils.selector(root);
        const nodes = q<HTMLElement>(".flow__node");
        const steps = q<HTMLElement>(".flow__step");
        const logs = q<HTMLElement>(".flow__log p");
        const rail = q<HTMLElement>(".flow__nodes")[0]!;
        const centre = (i: number) => nodes[i]!.offsetTop + nodes[i]!.offsetHeight / 2 - rail.offsetTop;

        if (desktop) root.current!.classList.add("is-pinned");

        gsap.set(logs, { autoAlpha: 0.15 });
        gsap.set(".flow__packet", { y: () => centre(0), autoAlpha: 0 });
        gsap.set(".flow__fill", { scaleY: 0, transformOrigin: "50% 0%" });
        if (desktop) gsap.set(steps.slice(1), { autoAlpha: 0, y: 40 });

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut", duration: 1 },
          paused: !desktop,
          scrollTrigger: desktop
            ? {
                trigger: root.current,
                start: "top top",
                end: () => `+=${window.innerHeight * 3.2}`,
                scrub: 0.8,
                pin: true,
                invalidateOnRefresh: true,
                snap: { snapTo: "labels", duration: { min: 0.2, max: 0.6 }, ease: "power2.inOut" },
              }
            : { trigger: root.current, start: "top 55%", once: true, onEnter: () => tl.play() },
        });

        STEPS.forEach((_, i) => {
          tl.addLabel(`step${i}`);
          const node = i < 4 ? i : 0;
          tl.set(nodes, { attr: { "data-active": "false" } })
            .set(nodes[node]!, { attr: { "data-active": "true" } })
            .to(".flow__packet", { y: () => centre(node), autoAlpha: 1 }, `step${i}`)
            .to(".flow__fill", { scaleY: i < 4 ? i / 3 : 1 }, `step${i}`)
            .to(logs[i]!, { autoAlpha: 1, duration: 0.4 }, `step${i}+=0.3`);
          if (i === 4) tl.to(".flow__packet", { scale: 1.6, duration: 0.4, yoyo: true, repeat: 1 }, "step4+=0.6");
          if (desktop && i > 0) {
            tl.to(steps[i - 1]!, { autoAlpha: 0, y: -40, duration: 0.5 }, `step${i}`).to(
              steps[i]!,
              { autoAlpha: 1, y: 0, duration: 0.6 },
              `step${i}+=0.3`,
            );
          }
          tl.to({}, { duration: 0.6 });
        });
        if (!desktop) tl.timeScale(1.8);
        timeline.current = tl;

        return () => {
          root.current?.classList.remove("is-pinned");
          timeline.current = undefined;
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="flow" data-theme="light" aria-labelledby="flow-title">
      <div className="container flow__inner">
        <div className="flow__copy">
          <p className="eyebrow section-index">
            <span>§ 01</span> How I build
          </p>
          <h2 id="flow-title" className="flow__title" data-reveal="words">
            Where the <em>rules</em> live.
          </h2>
          <ol className="flow__steps">
            {STEPS.map((s, i) => (
              <li className="flow__step" key={s.title}>
                <span className="flow__step-num">0{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
          <TransitionLink to="/work/edumanage" label="EduManage" className="text-link flow__more" data-cursor="Read">
            Read the EduManage case study
          </TransitionLink>
        </div>

        <figure className="flow__figure" aria-label="Diagram: one request through EduManage">
          <div className="flow__figure-head">
            <span className="eyebrow">Fig. 1 — One request through EduManage</span>
            <button type="button" className="flow__replay" onClick={() => timeline.current?.restart()}>
              <Play />
              Replay
            </button>
          </div>
          <div className="flow__diagram">
            <div className="flow__rail" aria-hidden="true">
              <span className="flow__fill" />
              <span className="flow__packet" />
            </div>
            <ol className="flow__nodes">
              {NODES.map((n, i) => (
                <li className="flow__node" key={n.name} data-active="false">
                  <span className="flow__node-num">0{i + 1}</span>
                  <span className="flow__node-name">
                    {n.name} <span>· {n.tech}</span>
                  </span>
                  <span className="flow__node-meta">{n.meta}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="flow__log" role="log" aria-label="Request trace">
            {STEPS.map((s) => (
              <p key={s.log[1]}>
                <span aria-hidden="true">{s.log[0]}</span> {s.log[1]}
              </p>
            ))}
          </div>
        </figure>
      </div>
    </section>
  );
}
