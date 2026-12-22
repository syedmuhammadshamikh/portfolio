export type Link = { label: string; href: string };

export type Screenshot = {
  src: string;
  alt: string;
  caption?: string;
  width: number;
  height: number;
  /** Optional art-directed crop served to phones, where the full desktop capture is illegible. */
  mobile?: { src: string; width: number; height: number };
};

/** Hand-built compositions for projects whose real UI can't be shown (private or client code). */
export type IllustrationKind = "club" | "clinic" | "intranet" | "society";

export type ProjectVisual =
  | { kind: "screens"; images: Screenshot[] }
  | { kind: "illustration"; variant: IllustrationKind };

export type ProjectStatus = "Complete" | "Delivered" | "In progress" | "Foundation stage";

export type CaseStudySection = {
  heading: string;
  body: string[];
  bullets?: string[];
  /** Index into the project's screenshots to show after this section. */
  figure?: number;
};

export type Project = {
  slug: string;
  name: string;
  category: string;
  context: string;
  year?: string;
  status: ProjectStatus;
  /** One sentence, shown on cards. */
  summary: string;
  problem: string;
  contribution: string;
  stack: {
    frontend?: string[];
    backend?: string[];
    data?: string[];
    infra?: string[];
  };
  decisions: string[];
  challenge?: { problem: string; approach: string };
  /** Only verifiable facts. Never invented metrics. */
  outcome: string;
  links: {
    live?: string;
    repo?: string;
    /** Shown when there is no public repo. */
    sourceNote?: string;
  };
  visual: ProjectVisual;
  caseStudy?: CaseStudySection[];
};

export type Role = {
  title: string;
  company: string;
  location: string;
  start: string;
  end: string;
  points: string[];
  stack: string[];
};

export type Capability = {
  name: string;
  detail: string;
  /** Project slugs (or "work" for day-job evidence) that back this claim up. */
  evidence: string[];
};

export type CapabilityGroup = {
  id: string;
  title: string;
  blurb: string;
  items: Capability[];
};
