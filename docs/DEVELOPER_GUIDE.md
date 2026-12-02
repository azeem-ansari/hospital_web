# Developer Guide

How the hospital website is built, and the rules that keep it easy for any developer to change.
Content editors who never touch code should read [CONTENT_GUIDE.md](CONTENT_GUIDE.md) instead.

## 1. Architecture in one minute

```
public/content/*.json, *.md  ──►  core services  ──►  pages and UI  ──►  prerendered HTML  ──►  CDN
   (edited without code)          (src/app/core)      (features, shared)   (npm run build)
```

- **Static site.** `npm run build` prerenders every route (doctors, specialities, branches,
  articles …) to plain HTML in `dist/hospital-website/browser/`. Any static host can serve it; no
  server or database.
- **Content is data.** Branding, menus, contacts and all page content live in `public/content/`.
  Pages never read files directly; they ask **`ContentRepository`**. To move content to a CMS
  (Strapi, Directus) or the OPDFlow API, write one class that extends `ContentRepository` and
  provide it in `core/content/provide-content.ts`.
- **Forms are pluggable.** Booking, contact and careers forms send through **`FormGateway`**.
  The provider is picked by `forms.provider` in `site.config.json` (WhatsApp, Web3Forms email,
  email link). A real API is one new class.
- **Hydration.** The browser re-uses the prerendered HTML. Below-the-fold homepage sections use
  `@defer (hydrate on viewport)`: their HTML is there for SEO, their code loads when scrolled to.

## 2. Folder map

```
src/app/
  core/            app-wide singletons — one instance for the whole site
    config/        SiteConfigService, ThemeService, feature guard, CONTENT_BASE_URL
    content/       ContentRepository (interface), JsonContentRepository, DirectoryService
    forms/         FormGateway (interface) + WhatsApp / Web3Forms / email adapters, FormGuard
    icons/         APP_ICONS: the only list of icons the site can use
    images/        image loader for the optimised WebP files and CDN photos
    layout/        header, mega-menu, mobile drawer, footer, quick actions, search dialog
    models/        TypeScript shapes of every content file
    search/        search index and ranking
    seo/           SeoService: titles, meta, Open Graph, JSON-LD
  shared/          reusable, stateless building blocks (inputs in, outputs out)
    cards/         doctor, speciality, branch, package, testimonial, article cards
    directives/    appButton, appReveal (scroll fade-in), appCountUp
    pipes/         telHref, whatsappHref
    ui/            icon, media, carousel, tabs, accordion, map, page hero, section header …
    utils/         pure helpers with unit tests (text, time, symptoms, validators)
  features/        one folder per page or page group
src/styles/        design tokens and global SCSS partials
src/testing/       test helpers (real config + content served from memory)
scripts/           Node build scripts (content checks, Markdown, brand assets, images, sitemap)
public/content/    site.config.json, content JSON, Markdown for articles and legal pages
assets-src/images/ original photos (optimised into public/images by `npm run images`)
e2e/               Playwright end-to-end, accessibility and layout tests
```

**Dependency rule:** `features` → `shared` + `core`; `shared` → `core/models` only; `core` never
imports `features`. A feature never imports another feature — move shared code to `shared/`.

## 3. Coding conventions

1. **Standalone components, OnPush, signals.** `input()`, `output()`, `signal()`, `computed()`,
   `linkedSignal()`, `rxResource()`. No `@Input()` decorators, no NgModules. OnPush is lint-enforced.
2. **New control flow** (`@if`, `@for`, `@switch`, `@defer`, `@let`) — lint-enforced.
3. **One component per folder** for anything with a template longer than ~15 lines:
   `name.component.ts | .html | .scss | .spec.ts`. Class names end in `Component` / `Directive`.
4. **Only pages inject data services.** Child sections and cards receive data as inputs.
5. **Aliases, not long paths:** `@core/…`, `@shared/…`, `@features/…`, `@testing/…`.
6. **No hard-coded content:** text that an editor may change, phone numbers, colours and image
   paths come from config or content.
7. **Pure logic in plain functions** (`*-logic.ts`, `shared/utils/*`) with unit tests;
   components stay thin.
8. **Accessibility:** keyboard reachable, visible focus, labelled controls, alt text, colour
   contrast ≥ 4.5:1 (axe tests fail the build otherwise).
9. **SSR-safe code:** never touch `window`/`document`/`localStorage` at construction time. Use
   `afterNextRender`, `isPlatformBrowser`, or event handlers (which only run in the browser).

## 4. Styling

- **Tokens first** — `src/styles/_tokens.scss`. Brand colours, radius and fonts are overwritten
  at runtime from `site.config.json` (ThemeService), and tints/shades are derived with
  `color-mix()`, so a rebrand needs no SCSS change.
- **Dark mode** — `:root[data-theme='dark']` overrides surfaces and text only.
- **Global patterns** (`.btn`, `.card`, `.badge`, `.chip`, `.field`, `.accordion`, `.grid`,
  `.section`) live in `src/styles/`. Component styles hold layout specific to that component.
- In component SCSS, `@use 'mixins' as *;` gives `up(md)`, `down(lg)`, `hover`, `focus-ring`.
- Breakpoints: `sm 640 · md 768 · lg 1024 · xl 1280` (the full desktop menu appears at `xl`).
- See every component at **`/dev/ui`** (development builds only).

## 5. Common tasks

| Task                    | Where                                                                                                                                                                   |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| New page                | `features/<name>/<name>-page.component.*`, route in `app.routes.ts`, `SeoService.update()` in the constructor                                                           |
| Page with `:slug`       | add `getPrerenderParams` in `app.routes.server.ts` so each slug is prerendered                                                                                          |
| New homepage section    | component in `features/home/sections/`, a `@case` in `home-page.component.html`, an entry in `home.json`, the id in `HomeSectionId` and in `scripts/content-schemas.ts` |
| New content field       | model in `core/models/content.models.ts` + schema in `scripts/content-schemas.ts` (they are type-checked against each other)                                            |
| New icon                | import it from `lucide` in `core/icons/app-icons.ts` and add one line to `APP_ICONS`                                                                                    |
| New form                | build it with Reactive Forms; send with `inject(FormGateway).submit({...})`; add `FormGuard` honeypot                                                                   |
| New form provider       | class extending `FormGateway` in `core/forms/`, wire it in `provide-form-gateway.ts`, add the name to `FormProvider`                                                    |
| Content from an API/CMS | class extending `ContentRepository`; swap it in `core/content/provide-content.ts`                                                                                       |
| Feature switch          | add a flag to `FeatureFlags` and `site.config.json`; guard routes with `featureEnabled('flag')`                                                                         |

## 6. Build pipeline

`npm run build` runs, in order:

1. `npm run content` — Markdown → JSON (`scripts/build-markdown.ts`)
2. `npm run validate` — every content file checked against its schema and cross-references
3. `npm run brand` — favicon, app icons, social image and web manifest from the config
4. `ng build` — compiles and prerenders every route
5. `scripts/postbuild.ts` — `sitemap.xml`, `robots.txt`, `404.html`

`npm start` runs steps 1 and 3 first, so the dev server always has generated files.
Generated files (`public/content/blog/*.json`, `public/content/pages/*.json`, `public/brand/`,
`public/images/`) are not committed.

## 7. Testing

| Command                 | What                                                                                                    |
| ----------------------- | ------------------------------------------------------------------------------------------------------- |
| `npm test`              | Vitest unit tests (pure logic, services, key components)                                                |
| `npm run test:coverage` | the same with a coverage report                                                                         |
| `npm run e2e`           | Playwright on desktop Chrome and a Pixel 7: flows, accessibility (axe), no sideways scrolling on phones |
| `npm run lighthouse`    | Lighthouse budgets on the built site (CI runs it on Linux)                                              |
| `npm run verify`        | lint + script type-check + format check + unit tests + build                                            |

Component tests use `provideTestingDefaults()` (real `site.config.json`) and
`provideTestContent()` (real content served from memory) from `src/testing/`.

## 8. Images

- Put originals (≥ 2400 px wide) in `assets-src/images/<folder>/`, run `npm run images`, then use
  `{ "src": "<folder>/<name>", "alt": "…" }` in content. The loader picks the right WebP size.
- Full `https://images.unsplash.com/…` or `https://images.pexels.com/…` URLs also work; the
  loader adds the CDN's resize parameters.
- `<app-media>` shows brand-coloured artwork when an item has no photo, so pages never look broken.

## 9. Deployment

The output folder is `dist/hospital-website/browser/`. Any static host works:

- **Cloudflare Pages / Netlify** — build command `npm run build`, output directory
  `dist/hospital-website/browser`. `public/_headers` sets security and caching headers;
  `404.html` is served for unknown URLs automatically.
- **GitHub Pages / any web server** — upload the folder; configure 404s to serve `404.html`.

Before going live: set `seo.siteUrl` to the real domain, replace placeholder phone numbers,
emails and addresses, review the legal pages, and add real photos.

## 10. Known limits and next steps

- **Maps** use the public OpenStreetMap tile servers, which are fine for low traffic. For a busy
  site, switch the tile URL in `shared/ui/map/map.component.ts` to a provider's free tier.
- **CV upload** on the careers form is a link field: free form services do not accept file
  attachments. A `FormGateway` for the OPDFlow API (or a paid plan) can add uploads later.
- **Online lab reports** link out to `links.labReports` in the config.
- **Hindi** — all text is in templates and content; Angular i18n or a `lang` field per content
  item can be added without restructuring.
