import type { Project } from "../content/types";
import { TransitionLink } from "../lib/transition";
import { BrowserFrame } from "./BrowserFrame";
import { ArrowRight, ArrowUpRight, Lock } from "./Icons";
import { Illustration } from "./Illustrations";

const STACK_LABELS = { frontend: "Frontend", backend: "Backend", data: "Data", infra: "Infra" } as const;

export function StackList({ stack }: { stack: Project["stack"] }) {
  const rows = (Object.keys(STACK_LABELS) as (keyof typeof STACK_LABELS)[]).filter((k) => stack[k]?.length);
  return (
    <dl className="stack">
      {rows.map((k) => (
        <div className="stack__row" key={k}>
          <dt className="eyebrow">{STACK_LABELS[k]}</dt>
          <dd>
            {stack[k]!.map((t) => (
              <span className="tag" key={t}>
                {t}
              </span>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function ProjectLinks({ project, explore = true }: { project: Project; explore?: boolean }) {
  const { links } = project;
  return (
    <div className="project-links">
      {explore && (
        <TransitionLink
          to={`/work/${project.slug}`}
          label={project.name}
          className="btn btn--solid"
          data-magnetic=""
          data-cursor="Open"
        >
          Explore Project
          <ArrowRight data-nudge="right" />
        </TransitionLink>
      )}
      {links.live && (
        <a className="btn btn--line" href={links.live} target="_blank" rel="noopener noreferrer">
          Live demo
          <ArrowUpRight data-nudge="diag" />
        </a>
      )}
      {links.repo && (
        <a className="btn btn--line" href={links.repo} target="_blank" rel="noopener noreferrer">
          Source code
          <ArrowUpRight data-nudge="diag" />
        </a>
      )}
      {!links.repo && links.sourceNote && (
        <p className="project-links__note">
          <Lock aria-hidden="true" />
          {links.sourceNote}
        </p>
      )}
    </div>
  );
}

export function ProjectVisual({ project, priority }: { project: Project; priority?: boolean }) {
  if (project.visual.kind === "illustration") {
    return (
      <Illustration variant={project.visual.variant} label={`Illustration of ${project.name}: ${project.summary}`} />
    );
  }
  return <BrowserFrame image={project.visual.images[0]!} label="EduManage · demo data" priority={priority} />;
}
