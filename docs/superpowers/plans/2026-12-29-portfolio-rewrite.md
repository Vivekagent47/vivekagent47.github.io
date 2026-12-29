# Portfolio Rewrite Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the old React 18 portfolio with a prerendered React 19 + Vite one-page site deployable to Cloudflare.

**Architecture:** Client build + SSR build of the same `<App/>`; `scripts/prerender.mjs` renders App with `react-dom/static` `prerender` and injects HTML into `dist/index.html`; client hydrates with `hydrateRoot`. All copy lives in `src/content.ts`. Plain CSS.

**Tech Stack:** React 19.3, Vite 8, @vitejs/plugin-react 6, TypeScript (latest; fall back to 5.x if `tsc` from 7.x breaks), Wrangler 4.

**Spec:** `docs/superpowers/specs/2026-12-29-portfolio-rewrite-design.md`

## Global Constraints
- Runtime deps: `react`, `react-dom` only. Dev deps: `vite`, `@vitejs/plugin-react`, `typescript`, `@types/react`, `@types/react-dom`, `wrangler`.
- No Tailwind, Sass, animation libs, router, lodash, web fonts.
- Viewport meta: `width=device-width, initial-scale=1` (no `user-scalable=no`, no `maximum-scale`).
- WCAG 2.2 AA contrast in light and dark; `prefers-reduced-motion` respected.
- Phone number never appears in the site.
- No `<img>` / image files (except `vc.ico` favicon). Icons are inline SVG; background is code-drawn.
- Node >= 20.19 (Vite 8 floor) in `engines`.

## Review Focus
- JS disabled → full content readable (prerendered HTML). Pinned by `scripts/check.mjs`.
- Keyboard-only user → skip link first in tab order, visible focus ring on every link.
- Dark mode → text/link contrast still AA.
- 320px-wide phone → no horizontal scroll; background pattern never overflows.
- External links → open in same tab (no surprise new windows), `rel="noopener noreferrer"`.

---

### Task 1: Scaffold build + prerender + Cloudflare config

**Files:**
- Delete: `src/**` (old), `.eslintrc.cjs`, `postcss.config.cjs`, `tailwind.config.js`, `tsconfig.app.json`, `tsconfig.node.json`, `package-lock.json`
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/entry-client.tsx`, `src/entry-server.tsx`, `src/App.tsx` (placeholder `<main><h1>Vivek Chauhan</h1></main>`), `scripts/prerender.mjs`, `scripts/check.mjs`, `wrangler.jsonc`

**Interfaces:**
- Produces: `src/entry-server.tsx` exports `render(): Promise<string>` (HTML string of `<App/>` via `prerender` from `react-dom/static`). `index.html` contains `<div id="root"><!--app--></div>`. Scripts: `build` = `tsc --noEmit && vite build && vite build --ssr src/entry-server.tsx --outDir dist-ssr && node scripts/prerender.mjs`, `check` = `node scripts/check.mjs`, `dev`, `preview`, `deploy` = `npm run build && wrangler deploy`.

- [ ] **Step 1: Write `scripts/check.mjs`** — reads `dist/index.html`, asserts: contains `Vivek Chauhan` inside `#root`; contains `<html lang="en"`; contains `<main`; does not contain `user-scalable`; does not contain `8426848459`. Exits 1 with message on failure.
- [ ] **Step 2: Run `npm run check`** — Expected: FAIL (no dist / old build).
- [ ] **Step 3: Implement scaffold files.** `prerender.mjs` imports `dist-ssr/entry-server.js`, replaces `<!--app-->`, writes `dist/index.html`, removes `dist-ssr`. `wrangler.jsonc`: `name: "vivek-portfolio"`, `compatibility_date: "2026-12-01"`, `assets: { directory: "./dist" }`. Add `dist-ssr`, `.wrangler` to `.gitignore`.
- [ ] **Step 4: `npm install && npm run build && npm run check`** — Expected: PASS.
- [ ] **Step 5: Commit** `chore: rebuild on React 19 + Vite with build-time prerender`

### Task 2: Content, sections, styles

**Files:**
- Create: `src/content.ts`, `src/styles.css`, `src/Icon.tsx`, `src/Background.tsx`
- Delete: `public/*.png`, `public/*.gif`
- Modify: `src/App.tsx`, `index.html` (meta: title, description, OG, canonical `https://vivekagent47.github.io/` — update when Cloudflare domain known)

**Interfaces:**
- Consumes: Task 1 build.
- Produces: `content.ts` exports `profile`, `experience: Job[]`, `projects: Project[]`, `skills: {group: string; items: string}[]`, `education: string`. `Project = { title; blurb; stack: string[]; links: {label: string; href: string}[]; featured?: boolean }`. `Icon({ name: 'github'|'linkedin'|'mail'|'file'|'external'|'instagram' })` → `aria-hidden` inline SVG. `Background()` → `aria-hidden` fixed SVG pattern.

- [ ] **Step 1: Extend `scripts/check.mjs`** — assert `#root` HTML contains: `Streamingo.ai`, `Chatdaddy`, `Console`, `dstream`, `Batwara`, `Discount Cup`, `Clear Mark`, `Coviz`, `Typer`, `href="mailto:vivekc0679@gmail.com"`, `linkedin.com/in/itsvivekchauhan`, `github.com/vivekagent47/dstream`, `github.com/vivekagent47/batwara`, `/resume.pdf`, `class="skip-link"`; contains no `<img`; every icon-only link has an accessible name (`aria-label`).
- [ ] **Step 2: Run `npm run build && npm run check`** — Expected: FAIL on `Streamingo.ai`.
- [ ] **Step 3: Write `content.ts`** from the résumé (`/Users/apple/Work/ai-job-search/documents/Vivek-Resume.pdf`) and old project data (git show `HEAD:src/components/projects/index.tsx`). 2–3 bullets per job, metrics first.
- [ ] **Step 4: Write `App.tsx`** — skip link → `<header>` (name, title, location, link row) → `<main id="main">` with `<section aria-labelledby>` for About, Experience, Projects (featured first), Skills, Education, Contact → `<footer>`. External links `rel="noopener noreferrer"`.
- [ ] **Step 5: Write `styles.css`** — tokens on `:root`, dark under `prefers-color-scheme: dark`, system font stack, max-width ~68ch column, `:focus-visible` outline, reduced-motion guard, responsive project grid.
- [ ] **Step 5b: Write `Icon.tsx` and `Background.tsx`** — background: deterministic abstract shapes (e.g. lines/circles from a fixed-seed loop) in an SVG at low opacity using `currentColor` tokens so it adapts to dark mode.
- [ ] **Step 6: `npm run build && npm run check`** — Expected: PASS. Check gzip JS size in Vite output (< ~70KB).
- [ ] **Step 7: Visual + a11y check** in browser at 320px and desktop, light and dark; tab through page.
- [ ] **Step 8: Commit** `feat: new portfolio content and design`
