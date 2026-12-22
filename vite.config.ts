import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { projects } from "./src/content/projects";

/**
 * Set SITE_URL at build time (e.g. SITE_URL=https://example.com npm run build) once the
 * production domain is known: social previews need an absolute image URL, and canonical
 * links should only exist when they are correct.
 */
const SITE_URL = process.env.SITE_URL?.replace(/\/$/, "");

const withSiteUrl = (html: string, path: string) =>
  SITE_URL
    ? html.replace('content="/og.png"', `content="${SITE_URL}/og.png"`).replace(
        "</head>",
        `  <link rel="canonical" href="${SITE_URL}${path}" />
    <meta property="og:url" content="${SITE_URL}${path}" />
  </head>`,
      )
    : html;

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/**
 * The site is a single-page app, so every URL would otherwise share the home page's
 * <title> and social-preview tags. After the build, write dist/work/<slug>/index.html
 * for each case study with its own head. Static hosts serve that file before falling
 * back to the SPA rewrite.
 */
function caseStudyHeads(): Plugin {
  return {
    name: "case-study-heads",
    apply: "build",
    transformIndexHtml(html) {
      return withSiteUrl(html, "/");
    },
    closeBundle() {
      const dist = resolve(__dirname, "dist");
      // The built shell already carries the home page canonical; drop it before re-adding per route.
      const shell = readFileSync(resolve(dist, "index.html"), "utf8").replace(
        /\s*<link rel="canonical"[^>]*>\s*<meta property="og:url"[^>]*>/,
        "",
      );
      for (const p of projects) {
        const title = escape(`${p.name} — case study · Shamikh ul Amin`);
        const description = escape(p.summary);
        const html = withSiteUrl(shell, `/work/${p.slug}`)
          .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
          .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${description}$2`)
          .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${title}$2`)
          .replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/, `$1${description}$2`);
        const dir = resolve(dist, "work", p.slug);
        mkdirSync(dir, { recursive: true });
        writeFileSync(resolve(dir, "index.html"), html);
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), caseStudyHeads()],
  server: { port: 5191, strictPort: true },
  preview: { port: 4191 },
  build: { target: "es2020" },
});
