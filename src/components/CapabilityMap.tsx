import { useEffect, useMemo, useRef, useState } from "react";
import { capabilityGroups, toolbox } from "../content/capabilities";
import { projects } from "../content/projects";
import { MQ, ScrollTrigger, gsap, useGSAP } from "../lib/gsap";
import { TransitionLink } from "../lib/transition";
import { ArrowRight } from "./Icons";

type Node = { id: string; name: string; note: string; href: string };

const NODES: Node[] = [
  ...projects.map((p) => ({ id: p.slug, name: p.name, note: p.category.split(" · ")[0]!, href: `/work/${p.slug}` })),
  { id: "work", name: "Day job", note: "Northstar Technologies", href: "#experience" },
];

/** Node positions on the orbit, in the figure's 0–100 coordinate space. */
const ORBIT = 39;
const POSITIONS = NODES.map((_, i) => {
  const angle = (-90 + (360 / NODES.length) * i) * (Math.PI / 180);
  return { x: 50 + ORBIT * Math.cos(angle), y: 50 + ORBIT * Math.sin(angle) };
});

const ALL = capabilityGroups.flatMap((g) => g.items.map((item) => ({ ...item, group: g.title, groupId: g.id })));

function NodeLink({ node, className, children }: { node: Node; className: string; children: React.ReactNode }) {
  return node.href.startsWith("#") ? (
    <a className={className} href={node.href}>
      {children}
    </a>
  ) : (
    <TransitionLink to={node.href} label={node.name} className={className} data-cursor="Open">
      {children}
    </TransitionLink>
  );
}

/**
 * Skills as a constellation. Pick a capability and lines draw from the hub to every project
 * (or the day job) that demonstrates it. Small screens drop the figure and keep the same
 * relationship as a "Seen in" list under the selected capability.
 */
export function CapabilityMap() {
  const root = useRef<HTMLElement>(null);
  const figure = useRef<HTMLDivElement>(null);
  const [groupId, setGroupId] = useState(capabilityGroups[0]!.id);
  const [selected, setSelected] = useState(capabilityGroups[0]!.items[0]!.name);

  const visible = useMemo(() => ALL.filter((c) => c.groupId === groupId), [groupId]);
  const current = ALL.find((c) => c.name === selected) ?? visible[0]!;
  const related = new Set(current.evidence);

  // Switching group changes the list height, which moves every trigger below: re-measure.
  const firstGroup = useRef(true);
  useEffect(() => {
    if (firstGroup.current) {
      firstGroup.current = false;
      return;
    }
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(frame);
  }, [groupId]);

  // Each selection: lines draw out from the hub, related nodes pulse, the hub text swaps.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          ".orbit__line",
          { drawSVG: "0%" },
          { drawSVG: "100%", duration: 0.8, ease: "power3.inOut", stagger: 0.07 },
        );
        gsap.fromTo(".orbit__hub-name", { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.6 });
        gsap.fromTo(
          ".orbit__node[data-related='true'] .orbit__ring",
          { scale: 0.6, autoAlpha: 0.9 },
          { scale: 1.5, autoAlpha: 0, duration: 1.1, ease: "power2.out", delay: 0.5, stagger: 0.07 },
        );
      });
      return () => mm.revert();
    },
    { scope: figure, dependencies: [current.name], revertOnUpdate: true },
  );

  // Entrance and the scroll-driven toolbox rows.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".orbit__card", {
          scale: 0.7,
          opacity: 0,
          stagger: 0.07,
          duration: 0.9,
          ease: "back.out(1.6)",
          scrollTrigger: { trigger: ".orbit", start: "top 75%", once: true },
        });
        gsap.from(".orbit__ring-guide", {
          scale: 0.4,
          opacity: 0,
          transformOrigin: "50% 50%",
          stagger: 0.12,
          duration: 1.4,
          scrollTrigger: { trigger: ".orbit", start: "top 75%", once: true },
        });
        gsap.utils.toArray<HTMLElement>(".ticker__row").forEach((row, i) => {
          gsap.fromTo(
            row,
            { xPercent: i % 2 ? -25 : 0 },
            {
              xPercent: i % 2 ? 0 : -25,
              ease: "none",
              scrollTrigger: { trigger: ".ticker", start: "top bottom", end: "bottom top", scrub: 0.5 },
            },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const half = Math.ceil(toolbox.length / 2);
  const rows = [toolbox.slice(0, half), toolbox.slice(half)];

  return (
    <section ref={root} id="capabilities" className="caps" data-theme="light" aria-labelledby="caps-title">
      <div className="container">
        <header className="caps__head">
          <p className="eyebrow section-index">
            <span>§ 03</span> Capabilities
          </p>
          <h2 id="caps-title" className="caps__title" data-reveal="words">
            Skills, <em>with receipts.</em>
          </h2>
          <p className="caps__lede" data-reveal="up">
            No percentages or logo walls. Choose a capability and the map draws a line to the work that proves it.
          </p>
        </header>

        <div className="caps__body">
          <div className="caps__panel">
            <div className="caps__tabs" role="group" aria-label="Capability area">
              {capabilityGroups.map((g, i) => (
                <button
                  key={g.id}
                  type="button"
                  className="caps__tab"
                  aria-pressed={groupId === g.id}
                  onClick={() => {
                    setGroupId(g.id);
                    setSelected(g.items[0]!.name);
                  }}
                >
                  <span>0{i + 1}</span>
                  {g.title}
                </button>
              ))}
            </div>
            <p className="caps__blurb">{capabilityGroups.find((g) => g.id === groupId)?.blurb}</p>

            <ul className="caps__list">
              {visible.map((c) => {
                const on = c.name === current.name;
                return (
                  <li key={c.name} className="cap" data-active={on}>
                    <button
                      type="button"
                      className="cap__button"
                      aria-pressed={on}
                      aria-controls="cap-detail"
                      onClick={() => setSelected(c.name)}
                      onMouseEnter={() => setSelected(c.name)}
                      onFocus={() => setSelected(c.name)}
                    >
                      <span className="cap__name">{c.name}</span>
                      <span className="cap__count" aria-label={`${c.evidence.length} sources`}>
                        {c.evidence.length}
                      </span>
                    </button>
                    {on && (
                      <div className="cap__detail" id="cap-detail" aria-live="polite">
                        <p>{c.detail}</p>
                        <p className="cap__seen">
                          <span className="eyebrow">Seen in</span>
                          {c.evidence.map((id) => {
                            const node = NODES.find((n) => n.id === id);
                            return node ? (
                              <NodeLink key={id} node={node} className="cap__seen-link">
                                {node.name}
                                <ArrowRight />
                              </NodeLink>
                            ) : null;
                          })}
                        </p>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div ref={figure} className="orbit" aria-hidden="true">
            <svg className="orbit__svg" viewBox="0 0 100 100" preserveAspectRatio="none">
              <circle className="orbit__ring-guide" cx="50" cy="50" r={ORBIT} />
              <circle className="orbit__ring-guide orbit__ring-guide--inner" cx="50" cy="50" r={ORBIT * 0.55} />
              {current.evidence.map((id) => {
                const i = NODES.findIndex((n) => n.id === id);
                if (i < 0) return null;
                const p = POSITIONS[i]!;
                return (
                  <line
                    key={`${current.name}-${id}`}
                    className="orbit__line"
                    x1="50"
                    y1="50"
                    x2={p.x}
                    y2={p.y}
                    vectorEffect="non-scaling-stroke"
                  />
                );
              })}
            </svg>

            <div className="orbit__hub">
              <span className="eyebrow">{current.group}</span>
              <span className="orbit__hub-name">{current.name}</span>
              <span className="orbit__hub-meta">
                {current.evidence.length} {current.evidence.length === 1 ? "source" : "sources"}
              </span>
            </div>

            {NODES.map((n, i) => (
              <div
                key={n.id}
                className="orbit__node"
                data-related={related.has(n.id)}
                style={{ left: `${POSITIONS[i]!.x}%`, top: `${POSITIONS[i]!.y}%` }}
              >
                {/* GSAP animates the inner card; the outer node owns position and CSS transitions. */}
                <span className="orbit__card">
                  <span className="orbit__ring" />
                  <span className="orbit__node-name">{n.name}</span>
                  <span className="orbit__node-note">{n.note}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="ticker" aria-label="Full toolbox">
        <p className="sr-only">{toolbox.join(", ")}</p>
        {rows.map((row, i) => (
          <div className="ticker__row" key={i} aria-hidden="true">
            {[...row, ...row].map((t, j) => (
              <span key={`${t}-${j}`}>{t}</span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
