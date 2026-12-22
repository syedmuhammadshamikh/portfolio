import type { CapabilityGroup } from "./types";

/**
 * Each capability names the work that demonstrates it. `evidence` holds project slugs,
 * or "work" for the day job at Northstar Technologies.
 */
export const capabilityGroups: CapabilityGroup[] = [
  {
    id: "frontend",
    title: "Frontend",
    blurb: "Where I’ve spent the most hours. Typed, componentised, and honest about loading and failure.",
    items: [
      {
        name: "Component architecture",
        detail: "Small design systems — buttons, dialogs, tables, tabs — reused across every module.",
        evidence: ["edumanage", "work"],
      },
      {
        name: "TypeScript + React",
        detail: "Typed API services and props so the compiler catches contract changes before users do.",
        evidence: ["edumanage", "society-saas"],
      },
      {
        name: "Server state & forms",
        detail: "TanStack Query for caching and refetching; React Hook Form for validated input.",
        evidence: ["edumanage"],
      },
      {
        name: "Multi-step flows",
        detail: "Wizards with derived pricing and clear confirmation states.",
        evidence: ["club-platform"],
      },
      {
        name: "Responsive, accessible UI",
        detail: "Mobile-first layouts, semantic markup, keyboard support and visible focus.",
        evidence: ["work", "intranet"],
      },
      {
        name: "CSS systems",
        detail: "Design tokens as custom properties; no framework required.",
        evidence: ["intranet"],
      },
    ],
  },
  {
    id: "backend",
    title: "Backend",
    blurb: "APIs with the rules on the server, where they can’t be bypassed.",
    items: [
      {
        name: "REST API design",
        detail: "Resource-oriented endpoints, one response envelope, OpenAPI docs.",
        evidence: ["edumanage", "clinic-pos"],
      },
      {
        name: "Auth & authorization",
        detail: "JWT access tokens, rotating refresh tokens, BCrypt, role checks per method.",
        evidence: ["edumanage"],
      },
      {
        name: "Multi-tenancy",
        detail: "Tenant resolved from the token into a request-scoped context; every query scoped.",
        evidence: ["edumanage", "society-saas"],
      },
      {
        name: "Validation & errors",
        detail: "DTO validation and a global exception handler that returns predictable errors.",
        evidence: ["edumanage"],
      },
      {
        name: "Spring Boot & Express",
        detail: "Java 21 / Spring Boot 3 for the larger systems; Node + Express where lighter fits.",
        evidence: ["edumanage", "clinic-pos"],
      },
    ],
  },
  {
    id: "data",
    title: "Data",
    blurb: "Schemas that enforce the business rules themselves.",
    items: [
      {
        name: "Relational modelling",
        detail: "Normalised schemas with explicit relationships, documented as ER diagrams.",
        evidence: ["edumanage"],
      },
      {
        name: "Integrity in the database",
        detail: "Tenant-aware unique constraints and indexes on every tenant key.",
        evidence: ["edumanage"],
      },
      {
        name: "Versioned migrations",
        detail: "Flyway owns the schema; the ORM only validates it.",
        evidence: ["edumanage", "society-saas"],
      },
      {
        name: "PostgreSQL · MySQL · SQLite",
        detail: "Picked to fit the deployment — SQLite for a single clinic, PostgreSQL for SaaS.",
        evidence: ["edumanage", "clinic-pos"],
      },
    ],
  },
  {
    id: "engineering",
    title: "Engineering",
    blurb: "The habits that make the other three dependable.",
    items: [
      {
        name: "Git & code review",
        detail: "Branching workflows and pull-request reviews inside an Agile team.",
        evidence: ["work"],
      },
      {
        name: "Testing & debugging",
        detail: "Integration tests on critical paths; root-causing production issues.",
        evidence: ["edumanage", "work"],
      },
      {
        name: "Docker & local DX",
        detail: "One-command environments, seed data, and mock APIs so anyone can run the project.",
        evidence: ["edumanage", "clinic-pos"],
      },
      {
        name: "Documentation",
        detail: "SRS, ER diagram, API reference and deployment guide written alongside the code.",
        evidence: ["edumanage"],
      },
    ],
  },
];

/** The fuller toolbox from the résumé, shown as a plain list under the groups. */
export const toolbox = [
  "JavaScript (ES6+)",
  "TypeScript",
  "Java",
  "SQL",
  "HTML5 / CSS3 / SASS",
  "React",
  "Next.js",
  "React Router",
  "Redux (basics)",
  "Tailwind CSS",
  "Node.js / Express",
  "Spring Boot",
  "PostgreSQL",
  "MySQL",
  "SQLite",
  "Jest / React Testing Library",
  "Docker",
  "Git / GitHub",
  "Vite / Webpack",
  "Postman",
  "WordPress",
];
