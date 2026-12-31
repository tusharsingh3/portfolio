# tushar-singh.com — Portfolio

Personal engineering portfolio for **Tushar Singh** (Full-Stack Developer, 6+ years), built with React 19, Vite, Tailwind CSS, Framer Motion, and Vercel Serverless Functions.

## What You Can Do (Visitor Features & Options)

- **Explore Projects by Architecture Layer:** Filter projects across **Client, API, and Data** layers, and open any project card to read a structured case study drawer (with shareable `#project=<slug>` links).
- **Try Live Interactive Demos:** Test live playgrounds right in the browser—previewing `nexlogger` output, an `AI Usage Tracker` toolbar simulation, and a sortable/filterable `DataGrid`.
- **Navigate Fast with Command Palette (`⌘K` / `Ctrl+K`):** Jump to any section, open any project case study, toggle themes, or open the printable resume using keyboard shortcuts.
- **Download or Print a One-Page Resume:** Open the built-in resume modal formatted for clean PDF export.
- **Get in Touch:** Send a message directly from the contact form (protected with rate limiting and optional Turnstile verification).

## Features

- **Interactive Hero & Mesh Canvas** — Pauseable `IntersectionObserver` + `visibilitychange` canvas mesh with `prefers-reduced-motion` support and isolated IST clock component.
- **Architecture Map & Project Gallery** — Cross-layer filtering (`client`, `api`, `data`), balanced 12-column responsive grid, empty-filter state, deep-linked `#project=<slug>` drawer with structured case study highlights.
- **Interactive Lab** — Lazy-loaded playground tabs featuring `nexlogger` output preview, `AI Usage Tracker` toolbar simulation, and a filterable/sortable DataGrid demo with full WAI-ARIA tab semantics.
- **Command Palette (`⌘K` / `Ctrl K`)** — Keyboard navigation (`ArrowUp`/`ArrowDown`/`Enter`/`Escape`), focus trap, body scroll lock, section jumps, project drawer opening, theme toggle, and printable resume shortcut.
- **Printable Engineering Resume** — One-pager modal styled with `@media print` for clean PDF export.
- **Hardened Contact API (`/api/contact`)** — Origin and `Content-Type` validation, strict email regex, control-character sanitization, URI-encoded `mailto:` links, optional Upstash Redis distributed rate limiting, optional Cloudflare Turnstile verification, Resend timeout, and sanitized error responses.
- **Edge-Cached Telemetry (`/api/stats`)** — Fetches live npm monthly downloads (`nexlogger`, `nexbase`, `nexbase-ui`) and GitHub repo stars with CDN caching (`s-maxage=3600, stale-while-revalidate=86400`) and graceful fallbacks.

## Local Development

```bash
npm install
npm run dev       # Vite dev server on http://localhost:5173
```

To execute Vercel serverless functions (`/api/contact`, `/api/stats`) locally, use the Vercel CLI:

```bash
npx vercel dev
```

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite dev server |
| `npm run lint` | Run ESLint across `src/`, `api/`, `tests/`, and configs |
| `npm test` | Run Vitest unit test suite |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview production build locally |

## Environment Variables

Configure these in Vercel Project Settings (and `.env.local` for `vercel dev`):

| Variable | Required | Purpose |
| :--- | :--- | :--- |
| `RESEND_API_KEY` | Yes (prod contact) | Resend API key for delivering contact form emails |
| `CONTACT_TO_EMAIL` | No | Destination inbox for contact enquiries |
| `CONTACT_FROM_EMAIL` | No | Verified sender address in Resend |
| `CONTACT_ALLOWED_ORIGINS` | No | Comma-separated extra allowed CORS/Origin values |
| `UPSTASH_REDIS_REST_URL` | No | Enables distributed rate limiting on `/api/contact` |
| `UPSTASH_REDIS_REST_TOKEN` | No | Auth token for Upstash Redis REST API |
| `TURNSTILE_SECRET_KEY` | No | Enables server-side Cloudflare Turnstile check in `/api/contact` |
| `VITE_TURNSTILE_SITE_KEY` | No | Renders Cloudflare Turnstile widget in `ContactForm` |
| `GITHUB_TOKEN` | No | Increases GitHub API rate limit in `/api/stats` (server-side only) |

## Deployment

Deployed on **Vercel** from `master`. Security headers and CSP are configured in `vercel.json`.
