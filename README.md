# Shamikh ul Amin — Portfolio

Personal portfolio for a full-stack developer. React 18 + TypeScript + Vite, with GSAP
(ScrollTrigger, SplitText, DrawSVG) as the only animation engine. Plain CSS with design tokens.

```bash
npm install
npm run dev        # http://localhost:5191
npm run build      # typecheck + production build into dist/
npm run preview    # serve dist/ on http://localhost:4191
npm run lint
```

## Editing content

Everything readable lives in `src/content/` — no component changes needed.

| File               | What it holds                                                                     |
| ------------------ | --------------------------------------------------------------------------------- |
| `profile.ts`       | Name, title, intro, manifesto, availability line, links, About, experience, education |
| `projects.ts`      | Projects in display order. `caseStudy` is optional — without it, the detail page is assembled from the project's own fields |
| `capabilities.ts`  | Skills, each with `evidence` (project slugs or `"work"`) that the skills map draws lines to |

**To add a public repo or live demo**, set `links.repo` / `links.live` on the project; the
"Source code" / "Live demo" buttons appear automatically and replace the "private" note.

Screenshots live in `public/work/<project>/`. `mobile` on a screenshot is an art-directed crop
served to phones via `<picture>`.

## Experience map

Palette: light pages (`#F6F7F9` / white), navy type (`#0E1525`), one cobalt accent (`#2F5BFF`).
Two navy bands — the work gallery and the contact finale — carry the drama. Tokens live in
`src/styles/tokens.css`; sections opt in with `data-theme="light"` or `data-theme="dark"`.

| Section | Tone | Motion |
| ------- | ---- | ------ |
| Hero | light | Pointer-reactive grid; name splits in; "building ___" rotates twice then rests; real EduManage screens in a 3D stack that tilts toward the pointer, with fact chips at different depths |
| Approach | white | Pinned; the statement lights up word by word |
| How I build (fig. 1) | light | Pinned, scroll-scrubbed walk of one request through EduManage; snaps to steps |
| Selected work | navy | Pinned horizontal gallery; per-panel clip reveals, parallax and title stagger via `containerAnimation` |
| Capabilities | light | Constellation: pick a capability and lines draw from the hub to the projects that prove it; tech ticker rows drift with scroll |
| About | white | Highlights draw across key phrases on scroll; At-a-glance card; principle cards |
| Experience | light | Milestone track drawn by scroll, stops light up; role cards |
| Contact | navy | Opens from a rounded card to full width; cobalt light follows the pointer |

Route changes play a curtain carrying the destination's name (`src/lib/transition.tsx`).
Browser back/forward skip it and navigate normally.

## Animation architecture

- `src/lib/gsap.ts` — registers plugins once and defines the motion tiers (`MQ.motion`,
  `MQ.desktop`, `MQ.compact`, `MQ.reduce`). Every animation lives inside `gsap.matchMedia()`
  within `useGSAP`, so it is scoped, cleaned up on unmount, and absent for reduced motion.
- `src/lib/reveals.ts` — declarative `data-reveal="lines|words|chars|up|stagger|clip"`.
- **Nothing is hidden by CSS.** Start states are applied by GSAP, so reduced-motion visitors
  (and anyone whose JS fails after render) get the complete layout.
- Desktop-only pieces (pins, horizontal track, pointer ring) are gated on
  `min-width: 1024px` / a fine pointer. Phones get vertical panels and no custom cursor.
- The hero has a watchdog that finishes its intro if the frame loop is frozen (background tab).
- Rises use `opacity`, not `autoAlpha`, wherever links may be inside, so they stay in the tab
  order; tabbing into an off-screen gallery panel scrolls the page to that panel.

## SEO / social

`vite.config.ts` writes `dist/work/<slug>/index.html` per project with its own title and
description. Once the production domain is known, build with it so the OG image URL is absolute
and canonical links are emitted:

```bash
SITE_URL=https://your-domain.example npm run build
```

`vercel.json` rewrites unknown paths to the SPA (static files win first).
