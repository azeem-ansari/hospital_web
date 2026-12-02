# Hospital Website

A fast, accessible, fully configurable multi-speciality hospital website built with Angular.
The hospital name, logo, colours, contacts, menus, doctors, specialities, hospitals, packages
and articles are all **data** in `public/content/`, so the same code can be rebranded and kept
up to date without touching components.

**Highlights:** prerendered static HTML for every page (SEO), doctor directory with filters,
4-step online booking, symptom finder, site search (Ctrl + K), maps, dark mode, WCAG 2.2 AA
checks, and only free, open-source tools.

## Requirements

- Node.js 24 (see `.nvmrc`; 22.18+ also works)
- npm 11

## Getting started

```bash
npm ci        # install exact dependency versions
npm start     # http://localhost:4200 (also prepares generated content and brand files)
```

## Scripts

| Command                                   | What it does                                                                |
| ----------------------------------------- | --------------------------------------------------------------------------- |
| `npm start`                               | Dev server with live reload                                                 |
| `npm run build`                           | Content checks → brand assets → prerender every page → sitemap, robots, 404 |
| `npm run build:pages`                     | Same build, served under `/hospital_web/` for GitHub Pages                  |
| `npm test` / `npm run test:watch`         | Unit tests (Vitest)                                                         |
| `npm run test:coverage`                   | Unit tests with coverage report                                             |
| `npm run e2e:install`                     | One-time download of Chromium for Playwright                                |
| `npm run e2e`                             | End-to-end, accessibility and mobile layout tests (Playwright + axe)        |
| `npm run lighthouse`                      | Lighthouse budgets on the built site                                        |
| `npm run lint` / `npm run lint:fix`       | ESLint for TypeScript and templates                                         |
| `npm run format` / `npm run format:check` | Prettier                                                                    |
| `npm run validate`                        | Check every content file and cross-reference                                |
| `npm run content`                         | Turn Markdown articles and pages into JSON                                  |
| `npm run brand`                           | Generate favicon, app icons, share image and manifest from the config       |
| `npm run images`                          | Optimise photos from `assets-src/images/` into `public/images/`             |
| `npm run verify`                          | Everything CI checks before the e2e tests                                   |

## Deploying

`npm run build` writes a fully static site to `dist/hospital-website/browser/`. Upload it to any
static host (Cloudflare Pages, Netlify, GitHub Pages). No Node server is needed.

**Live site:** https://azeem-ansari.github.io/hospital_web/

Branches and automation (`.github/workflows/`):

- `dev` — day-to-day work. Every push and pull request runs **CI** (lint, types, formatting,
  unit tests, build).
- `main` — what is live. Every push to `main` runs **Deploy to GitHub Pages**, which builds with
  `npm run build:pages` and publishes it. Merge `dev` into `main` through a pull request.

One-time setup on GitHub: **Settings → Pages → Source: GitHub Actions**. If the site moves to its
own domain, set `seo.siteUrl` in `public/content/site.config.json` and use `npm run build`.

## Documentation

- [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md) — for editors: rebrand, add doctors, write articles
- [docs/DEVELOPER_GUIDE.md](docs/DEVELOPER_GUIDE.md) — for developers: architecture, conventions, tasks
- [CREDITS.md](CREDITS.md) — sources and licences of images, icons and fonts
- Living UI kit: run `npm start` and open `/dev/ui`
