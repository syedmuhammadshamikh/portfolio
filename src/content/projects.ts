import type { CaseStudySection, Project, Screenshot } from "./types";

const shot = (name: string, alt: string, caption?: string): Screenshot => ({
  src: `/work/edumanage/${name}.webp`,
  alt,
  caption,
  width: 1600,
  height: 1000,
});

/**
 * Projects in display order. The first one is rendered as the lead feature.
 * Rule for this file: only facts that can be checked against the code or the résumé.
 */
export const projects: Project[] = [
  {
    slug: "edumanage",
    name: "EduManage",
    category: "Multi-tenant SaaS · School management",
    context: "Personal product · solo build",
    year: "2026",
    status: "In progress",
    summary:
      "One deployment serving many schools, each with fully isolated data — Spring Boot API, PostgreSQL, and a typed React portal for five roles.",
    problem:
      "Schools run admissions, attendance and fees across spreadsheets and disconnected tools. A SaaS fixes that only if many schools can share one platform without any chance of one school reading another’s records.",
    contribution:
      "Designed and built it end to end: the data model and Flyway migrations, the Spring Boot REST API with JWT auth and role checks, and the React + TypeScript portal.",
    stack: {
      frontend: ["React 18", "TypeScript", "Vite", "Tailwind CSS", "TanStack Query", "Recharts"],
      backend: ["Java 21", "Spring Boot 3", "Spring Security 6", "Spring Data JPA", "OpenAPI / Swagger"],
      data: ["PostgreSQL", "Flyway migrations", "H2 for the dev profile"],
      infra: ["Docker Compose", "Nginx (frontend image)"],
    },
    decisions: [
      "Shared schema with a school_id on every business table, instead of a schema per tenant — one migration path and one connection pool.",
      "The tenant comes from the signed JWT, never from the URL: a filter puts the school id into a request-scoped TenantContext.",
      "Uniqueness is scoped per tenant in the database itself, e.g. UNIQUE (school_id, admission_no).",
      "Short-lived access tokens plus server-side refresh tokens that rotate on use and are revoked on logout.",
    ],
    challenge: {
      problem: "With a shared schema, one forgotten WHERE clause leaks a school’s data to another school.",
      approach:
        "Every service resolves the tenant through a single helper and scopes its queries with it; super-admin work lives in a separate /api/super-admin namespace instead of null checks scattered through services.",
    },
    outcome:
      "Phase 1 platform complete — auth, RBAC, tenant onboarding and the academic core. The codebase now has 16 REST controllers, 3 versioned migrations and an integration-tested auth flow; Phase 2 operations modules (fees, attendance, library, transport) are in progress. Not yet deployed publicly.",
    links: {
      sourceNote: "Private repository — happy to walk through the code on a call.",
    },
    visual: {
      kind: "screens",
      images: [
        {
          ...shot(
            "dashboard",
            "EduManage school dashboard with student, teacher, class and subject counts, a students-per-class bar chart, gender split, and today’s attendance at 92.1%.",
            "School admin dashboard — live KPIs and charts, seeded demo data",
          ),
          mobile: { src: "/work/edumanage/dashboard-mobile.webp", width: 960, height: 720 },
        },
        shot(
          "fees",
          "EduManage fee management screen with billed, collected and outstanding totals and an invoice table with paid, partial, unpaid and overdue statuses.",
          "Fees — invoices with status states (Phase 2 module)",
        ),
        shot(
          "students",
          "EduManage students list with search, class and status filters, and a paginated table of students.",
          "Students — search, filters and pagination",
        ),
        shot(
          "login",
          "EduManage sign-in screen with email and password fields and demo account shortcuts.",
          "Sign-in — demo accounts for reviewers",
        ),
        shot("attendance", "EduManage attendance screen for marking a section’s attendance.", "Attendance marking"),
        shot(
          "classes",
          "EduManage classes and sections management screen.",
          "Classes & sections with class-teacher assignment",
        ),
      ],
    },
    caseStudy: [
      {
        heading: "The problem",
        body: [
          "Most schools I’ve seen manage students, attendance and fees in a mix of spreadsheets and single-purpose tools. Nothing talks to anything else, and reporting means copying numbers by hand.",
          "A hosted platform solves that — but the moment several schools share one system, data isolation stops being a feature and becomes the product. A parent at one school must never be one bug away from another school’s records.",
        ],
      },
      {
        heading: "Requirements & constraints",
        body: ["I set these before writing code, because they decide the architecture:"],
        bullets: [
          "Five roles with different powers: Super Admin, School Admin, Teacher, Student, Parent.",
          "Strict tenant isolation, enforced on the server — not by hiding things in the UI.",
          "One deployment and one database, to keep hosting cost flat as schools are added.",
          "Runs locally with a single command, so a reviewer can try it in minutes.",
          "The authentication path must be covered by automated tests.",
        ],
      },
      {
        heading: "Architecture",
        body: [
          "A React + TypeScript single-page app talks to a Spring Boot REST API over JSON with a bearer token. The API owns every rule; PostgreSQL owns the data, with the schema versioned by Flyway.",
          "On login the API signs a JWT that carries the user’s school id. A filter validates the token on every request and stores that id in a request-scoped TenantContext. Services read it from one helper and scope every query with it.",
        ],
        figure: 0,
      },
      {
        heading: "Key decisions",
        body: [
          "Shared schema over schema-per-tenant. Separate schemas give stronger isolation, but every migration then runs N times and connection pools multiply. For a product at this stage, a school_id discriminator on every business table plus disciplined service-layer scoping is the better trade.",
          "Tenant from the token, not the request. If the school id came from a URL or header, a curious user could change it. Taking it from a signed token means the client never chooses its tenant.",
          "Constraints that understand tenants. Admission numbers, employee numbers, class names and subject codes are unique per school — UNIQUE (school_id, admission_no) — so two schools can both have student GW-001 and the database still rejects duplicates inside one school.",
          "Rotating refresh tokens. Access tokens are short-lived; refresh tokens are stored server-side, swapped for a new one on every refresh, and revoked on logout or when expired.",
        ],
      },
      {
        heading: "Implementation",
        body: [
          "The frontend has a small design system of its own — buttons, cards, dialogs, tables, tabs and pagination — so every module looks and behaves the same. Server state goes through TanStack Query; forms use React Hook Form; routes are wrapped in a ProtectedRoute that checks the user’s role.",
          "The backend is organised by layer — controllers, services, repositories, DTO records — with a global exception handler that returns one consistent response envelope, and OpenAPI docs generated from the code.",
        ],
        figure: 1,
      },
      {
        heading: "Challenges & trade-offs",
        body: [
          "The weak point of a shared schema is human: one query without the tenant filter is a data leak. I reduced the surface by routing every tenant lookup through one helper and keeping platform-level operations in their own /api/super-admin namespace, so services never branch on “is this a super admin?”.",
          "The honest trade-off is that isolation still depends on that discipline. The next layer of defence I’d add is PostgreSQL row-level security, so the database refuses cross-tenant reads even if application code gets it wrong.",
          "My machine couldn’t run the JDK 21 + Docker stack for a while, so I wrote a zero-dependency Node mock that mirrors the API’s endpoints and response envelope. The frontend kept moving, and the same mock now lets anyone preview the portal without Java installed.",
        ],
        figure: 2,
      },
      {
        heading: "Testing, security & reliability",
        body: ["What exists today, and what doesn’t yet:"],
        bullets: [
          "Integration tests boot the app on H2 and cover the auth flow: an unauthenticated request is rejected, login then dashboard access succeeds, bad credentials fail.",
          "Passwords hashed with BCrypt; role checks with @PreAuthorize on controller methods, plus route guards in the UI.",
          "Request validation on DTOs and a global exception handler, so errors reach the client in one predictable shape.",
          "Not yet: tests for the newer Phase 2 modules, or load testing. Both are on the list before any real school uses it.",
        ],
      },
      {
        heading: "Outcome & lessons",
        body: [
          "Phase 1 is complete: authentication, RBAC, tenant onboarding and the academic core, documented with an SRS, ER diagram, API reference and deployment guide. Phase 2 operations — fees, attendance, exams, library, transport, hostel and payroll — are being built on the same foundation. It isn’t publicly deployed and has no real users yet, so I make no claims about scale.",
          "The biggest lesson: decide where the rules live before building screens. Once tenant scoping and roles were settled on the server, each new module was mostly a matter of following the pattern.",
        ],
      },
    ],
  },
  {
    slug: "club-platform",
    name: "Club Management Platform",
    category: "Member portal · Bookings & subscriptions",
    context: "Professional work · proprietary codebase",
    status: "Delivered",
    summary:
      "Member-facing modules for a club management product: event reservations, dining bookings, family and guest cards, and a multi-step subscription flow.",
    problem:
      "Members needed to reserve events, book dining, manage family and guest cards, and subscribe to club sections themselves — with prices that stay understandable as options change.",
    contribution:
      "Built the member-facing React modules against existing REST APIs, including the multi-step section subscription flow with a live price breakdown and confirmation states.",
    stack: {
      frontend: ["React", "JavaScript", "Context API", "Responsive CSS"],
      backend: ["REST APIs (existing platform)"],
    },
    decisions: [
      "The price summary is derived from the current selection on every step, so totals can never drift from what the member picked.",
      "Shared card components across reservations, family members and guest cards instead of one-off layouts per module.",
    ],
    outcome:
      "Member-facing modules for reservations, dining, family and guest cards, and section subscriptions. The code is proprietary, so the visual here illustrates the flow rather than showing the product.",
    links: { sourceNote: "Proprietary — can discuss the approach in detail." },
    visual: { kind: "illustration", variant: "club" },
  },
  {
    slug: "clinic-pos",
    name: "Dental Clinic POS",
    category: "Full-stack · Point of sale & clinic management",
    context: "Full-stack build",
    status: "Delivered",
    summary:
      "Appointments, patient records, treatments and billing in one system — a React front end on an Express + SQLite REST API.",
    problem:
      "A clinic front desk juggling appointments, patient history, treatments and invoices in separate places needed one system that ties a visit to its bill.",
    contribution:
      "Designed the REST API layer and built the component-driven React front end on top of it, with seeded data, reset scripts and a single command that runs API and web together.",
    stack: {
      frontend: ["React", "JavaScript"],
      backend: ["Node.js", "Express", "REST API"],
      data: ["SQLite"],
    },
    decisions: [
      "SQLite for a single-clinic deployment: zero setup, one file to back up, and plenty for one front desk.",
      "Seed and reset scripts so a fresh, realistic dataset is one command away during development and demos.",
    ],
    outcome: "Covers appointments, patient records, treatments and billing/invoicing end to end.",
    links: { sourceNote: "Source available on request." },
    visual: { kind: "illustration", variant: "clinic" },
  },
  {
    slug: "intranet",
    name: "Corporate Intranet",
    category: "Internal platform · Design system",
    context: "Built for a corporate technology group",
    year: "2026",
    status: "Complete",
    summary:
      "A seven-route React intranet on a token-based CSS system with zero UI dependencies — plus a no-build HTML/CSS/JS edition for SharePoint.",
    problem:
      "A technology group needed one internal home for strategy, teams, news and tools — and it had to work both as a modern web app and inside SharePoint, which can’t run a React build.",
    contribution:
      "Built both editions: the React 18 + React Router app and the static SharePoint version, sharing one design language.",
    stack: {
      frontend: ["React 18", "React Router 6", "Vite 5", "CSS design tokens"],
      infra: ["Static HTML/CSS/JS build for SharePoint"],
    },
    decisions: [
      "No UI framework — colours, type, radii and spacing are defined once as CSS custom properties, and both editions consume them.",
      "All content in one data file, so publishing a story or event never touches a component.",
      "In the SharePoint edition the header and footer are injected by one shared script instead of being copy-pasted into nine pages.",
    ],
    outcome:
      "Seven routes including dynamic article pages, a filterable news list and a searchable tools directory; the SharePoint edition ships as nine pages and two shared assets with no build step.",
    links: { sourceNote: "Client work — shared privately on request." },
    visual: { kind: "illustration", variant: "intranet" },
    caseStudy: [
      {
        heading: "The problem",
        body: [
          "The group had news, strategy documents, team information and tool links scattered across email and shared drives. It wanted one internal home — and the same site needed to live inside SharePoint, where a React build pipeline isn’t an option.",
        ],
      },
      {
        heading: "Approach",
        body: [
          "I treated it as one design system with two delivery targets. Tokens for colour, type, radius and spacing are defined once; the React app and the static edition both consume them, so they look identical without sharing a runtime.",
        ],
        bullets: [
          "React edition: React 18 + React Router 6 on Vite, with routes for home, strategy, teams, news, article pages, tools and people, plus a 404.",
          "Static edition: nine HTML pages, one stylesheet and one script. Shared chrome (header, footer, icons) is rendered by that script so it’s defined once.",
          "A SharePoint theme JSON so the host site’s palette matches the pages.",
        ],
      },
      {
        heading: "Key decisions",
        body: [
          "No UI framework and no CSS-in-JS. For a content site the cost of a component library outweighs what it gives; plain CSS layered as tokens → base → layout → page keeps the output small and easy to hand over.",
          "Content as data. Every story, event, team and quick link lives in one file, so non-developers can publish without touching components.",
          "Inline SVG icons that inherit currentColor — no icon font, no extra request, and they theme for free.",
        ],
      },
      {
        heading: "Trade-offs & lessons",
        body: [
          "Maintaining two editions means discipline: a change to the design has to land in both. Keeping tokens as the single source of truth made that manageable.",
          "The lesson I took away: when the hosting environment is constrained, design the system first and treat the framework as an implementation detail.",
        ],
      },
    ],
  },
  {
    slug: "society-saas",
    name: "Society Management SaaS",
    category: "Multi-tenant SaaS · Web + mobile",
    context: "Personal product",
    year: "2026",
    status: "Foundation stage",
    summary:
      "Admin web app, member mobile app and a shared Spring Boot API for residential societies — the foundation is in place, business modules are next.",
    problem:
      "Residential societies handle maintenance dues, security and member requests by hand. The goal is one platform with an admin portal and a mobile app for residents.",
    contribution:
      "Set up the monorepo and architecture: Spring Boot API with a tenant context and Flyway-owned schema, a React admin portal, and an Expo mobile app.",
    stack: {
      frontend: ["React 18", "TypeScript", "MUI", "TanStack Query", "Expo / React Native"],
      backend: ["Java 21", "Spring Boot 3.3", "Spring Security", "MapStruct"],
      data: ["PostgreSQL 16", "Flyway"],
      infra: ["Docker Compose"],
    },
    decisions: [
      "Same shared-schema tenancy pattern proven in EduManage, keyed on society_id.",
      "JPA set to validate only — Flyway owns the schema, so production never auto-alters tables.",
    ],
    outcome:
      "Foundation only: project structure, core tables, health endpoints and app shells. Authentication, payments and notifications are not built yet.",
    links: { sourceNote: "Private — early stage." },
    visual: { kind: "illustration", variant: "society" },
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

/** Case-study sections: hand-written where they exist, otherwise assembled from the project's own fields. */
export function detailSections(p: Project): CaseStudySection[] {
  if (p.caseStudy) return p.caseStudy;
  return [
    { heading: "The problem", body: [p.problem] },
    { heading: "My role", body: [p.contribution] },
    { heading: "Key decisions", body: [], bullets: p.decisions },
    ...(p.challenge ? [{ heading: "Hardest problem", body: [p.challenge.problem, p.challenge.approach] }] : []),
    { heading: "Where it stands", body: [p.outcome] },
  ];
}
