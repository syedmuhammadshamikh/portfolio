import type { Link, Role } from "./types";

/**
 * Everything personal lives here. Edit this file (and projects.ts / capabilities.ts)
 * to update the site — no component changes needed.
 */
export const profile = {
  fullName: "Syed Muhammad Shamikh ul Amin",
  givenName: "Syed Muhammad",
  displayName: "Shamikh ul Amin",
  title: "Full-Stack Developer",
  location: "Karachi, Pakistan",
  timezone: "PKT · UTC+5",
  // Edit or set to "" to hide the availability line in the hero.
  availability: "Open to full-stack and frontend roles",
  email: "smshamikhulamin@gmail.com",
  github: "https://github.com/syedmuhammadshamikh",
  linkedin: "https://www.linkedin.com/in/syed-muhammad-shamikh-ul-amin/",
  resume: {
    href: "/Syed_Muhammad_Shamikh_ul_Amin_Resume.pdf",
    label: "Résumé",
    meta: "PDF · 2 pages",
  },

  headline: "Reliable web products, from the database schema to the last pixel.",
  intro:
    "I’ve spent four years shipping React interfaces for real businesses, and learned that a screen is only as good as the data behind it. So I build the whole path: typed React front ends, REST APIs in Spring Boot and Node, and PostgreSQL models that keep every customer’s data exactly where it belongs.",
  manifesto:
    "Four years of shipping React interfaces taught me that a screen is only as good as the data behind it. So I build the whole path — typed front ends, APIs that own the rules, and schemas that keep every customer’s data exactly where it belongs.",
} as const;

export const socials: Link[] = [
  { label: "GitHub", href: profile.github },
  { label: "LinkedIn", href: profile.linkedin },
];

/** The at-a-glance strip under the hero. Keep it to four facts a recruiter scans for. */
export const facts: { label: string; value: string; note: string }[] = [
  { label: "Now", value: "Frontend Developer", note: "Northstar Technologies · since May 2023" },
  { label: "Before", value: "WordPress & Frontend", note: "Ecommerce Elite Development · 2022–23" },
  { label: "Core stack", value: "React · TypeScript", note: "Spring Boot · Node/Express · PostgreSQL" },
  { label: "Education", value: "BS Software Engineering", note: "Sir Syed University (SSUET) · 2023" },
];

export const about = {
  /** Phrases inside the lead that get a scroll-drawn highlight. */
  highlights: ["vague requirement", "rely on"],
  /** The At-a-glance card. Facts from the résumé only. */
  glance: [
    { label: "Based in", value: "Karachi, Pakistan", note: "PKT · UTC+5" },
    { label: "Experience", value: "4+ years", note: "Shipping web products since 2022" },
    { label: "Focus", value: "Full-stack web", note: "React · Spring Boot · Node · PostgreSQL" },
    { label: "Education", value: "BS Software Engineering", note: "SSUET, Karachi · 2023" },
    { label: "Also", value: "Networks & systems", note: "Setup, troubleshooting, support" },
  ],
  lead: "I like the part of the job where a vague requirement turns into something a person can rely on.",
  paragraphs: [
    "I started out building WordPress sites for business clients, where the feedback loop is brutally short: if a page breaks on a phone, the client calls you. That habit stuck. At Northstar Technologies I build React interfaces on top of REST APIs — and most of what I’ve learned there is about the parts users never see: loading and error states, auth that expires at the wrong moment, data that doesn’t arrive in the shape the design assumed.",
    "Outside the day job I build products end to end. EduManage, a multi-tenant school platform, is where I worked through the questions a frontend role rarely asks you: how to model the data, where tenant isolation should be enforced, and how to prove the auth flow works before anyone logs in.",
    "I also have a background in network setup and systems support, so I’m comfortable when the problem turns out not to be in the code at all.",
  ],
  principles: [
    {
      title: "Design the unhappy path",
      body: "Empty, loading, expired and failed states get designed with the same care as the happy path — they’re what users remember.",
    },
    {
      title: "Put rules where they can’t be skipped",
      body: "Tenant scoping in the service layer, roles checked on the server, constraints in the schema. The UI is a convenience, not a guard.",
    },
    {
      title: "Keep it legible",
      body: "Plain names, small components, content separated from layout. The next person to open the file is usually me in six months.",
    },
  ],
};

export const experience: Role[] = [
  {
    title: "Frontend Developer",
    company: "Northstar Technologies, Inc.",
    location: "Karachi, Pakistan",
    start: "May 2023",
    end: "Present",
    points: [
      "Build scalable React.js applications with responsive interfaces across desktop and mobile.",
      "Maintain reusable component libraries and shared layouts that keep UI consistent across client modules and cut duplicate code.",
      "Integrate the frontend with backend REST APIs — authentication, data flow, loading states and error handling.",
      "Turn UI/UX designs into cross-browser interfaces with mobile-first, accessible markup.",
      "Troubleshoot production issues and improve code quality and load times; work in code reviews and Git branching workflows within an Agile team.",
      "Handle network setup and first-level systems support, and help gather client requirements for technical planning.",
    ],
    stack: ["React", "JavaScript", "REST APIs", "Git", "Agile"],
  },
  {
    title: "WordPress & Frontend Developer",
    company: "Ecommerce Elite Development",
    location: "Karachi, Pakistan",
    start: "Aug 2022",
    end: "Mar 2023",
    points: [
      "Developed and customised WordPress sites — themes, plugins and page layouts built to client requirements.",
      "Built responsive layouts with Elementor, Divi, WPBakery and BeTheme to match approved mockups.",
      "Managed content, performance and ongoing maintenance for client sites.",
    ],
    stack: ["WordPress", "PHP", "HTML/CSS", "JavaScript"],
  },
];

/** Career milestones for the Experience track. Dates from the résumé and project history. */
export const milestones = [
  { when: "2019", title: "Started BS Software Engineering", note: "SSUET, Karachi" },
  { when: "Aug 2022", title: "WordPress & Frontend Developer", note: "Ecommerce Elite Development" },
  { when: "2023", title: "Graduated", note: "BS Software Engineering" },
  { when: "May 2023", title: "Frontend Developer", note: "Northstar Technologies" },
  { when: "2026", title: "Building EduManage", note: "Multi-tenant SaaS, end to end" },
];

export const education = [
  {
    degree: "BS Software Engineering",
    school: "Sir Syed University of Engineering & Technology, Karachi",
    period: "2019 — 2023",
  },
  {
    degree: "Intermediate (Pre-Engineering)",
    school: "PECHS Government Degree & Science College, Karachi",
    period: "2016 — 2018",
  },
];
