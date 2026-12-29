# Portfolio rewrite — design

## Intent
Replace the 2024 React 18 portfolio with a new site that serves job hunting (recruiter skims in ~30s) and acts as a long-lived personal home base. Positioning matches the résumé: Software Engineer — backend, data, AI.

## Goals
- Latest React (19) + Vite; deploys to Cloudflare (Workers static assets or Pages) with no server code.
- Fast: real HTML at first byte (build-time prerender), minimal JS, no web fonts blocking render.
- Accessible: WCAG 2.2 AA — semantic landmarks, skip link, visible focus, AA contrast in light and dark, zoom allowed, `prefers-reduced-motion` respected.
- Easy to read: single column, generous type, system font stack.

## Non-goals
- Blog, CMS, contact form, analytics (add later if wanted).
- Animation libraries, smooth scroll, cursor effects (old site's main weight and a11y problem).

## Content (single `src/content.ts`)
- **Hero:** name, "Software Engineer — backend, data & AI", Gurugram; links: Résumé (`/resume.pdf`), Email, GitHub, LinkedIn.
- **About:** 2–3 lines derived from the résumé.
- **Experience:** Streamingo.ai, Chatdaddy, Console — 2–3 strongest bullets each, metrics first.
- **Projects:** featured dstream, Batwara (GitHub links only for now; live links later). Then the old four: Discount Cup, Clear Mark, Coviz, Typer, with live links. No screenshots.
- **Skills:** five résumé groups as plain text.
- **Education:** B.Tech one line.
- **Contact:** email and LinkedIn (primary), GitHub, Instagram.
- Phone number not shown (scraping).

## Approaches considered
- **A. Vite + React 19 SPA, prerendered at build with `react-dom/static` — chosen.** Smallest setup that still gives real HTML for speed/SEO.
- B. React Router v7 framework mode with prerender — more framework than a one-page site needs.
- C. Astro + React islands — least JS, but moves away from the requested React + Vite.

## How
- Plain CSS with custom properties; light/dark via `prefers-color-scheme`. No Tailwind.
- Build: `vite build` (client) + `vite build --ssr` for a server entry, then a small Node script prerenders `<App/>` into `dist/index.html`; client uses `hydrateRoot`.
- `wrangler.jsonc` with `assets.directory = "./dist"`; deploy via `wrangler deploy` (or Pages: build `npm run build`, output `dist`).
- Remove old deps, Sass, Tailwind, ESLint 8 config; old components deleted. Delete `public/` images; keep only `vc.ico`.
- No images, no icons: plain underlined text links (owner chose editorial direction "A" after reviewing github.com/emmabostian/developer-portfolios, 2026-12-29).
- Layout/look (owner picked a mix of brittanychiang.com + taniarascia.com, 2026-12-29): on wide screens a sticky left panel (mark, name, role, one-line status, section nav with scroll-highlight, Email/LinkedIn/GitHub/Résumé) and scrolling content on the right; single column on phones with nav hidden. Warm cream / warm dark palette, bold system sans headings, monospace dates and stacks, one magenta link accent. Work/Projects/Skills as aligned label|content rows; no cards, pills or icons.
- Code-drawn art is one small generated contour "mark" above the name (`Mark.tsx`, deterministic integer math, `aria-hidden`), not a full-page background.
- Meta: title, description, Open Graph, canonical.

## Left to the builder
- Exact copy wording, visual details within the above constraints.
- dstream/Batwara GitHub URLs confirmed: `github.com/vivekagent47/dstream`, `github.com/vivekagent47/batwara`.
- `resume.pdf` supplied by owner (ideally phone-free copy).
