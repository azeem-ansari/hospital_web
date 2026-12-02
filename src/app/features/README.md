# features

One folder per page or page group. Each holds its page component, the sections only that page
uses, and (when it has child pages) its own routes file.

```
features/
├─ home/            /                          sections in home/sections/, order from home.json
├─ about/           /about
├─ specialities/    /specialities, /:slug
├─ doctors/         /doctors, /:slug           filters in doctor-filters.ts
├─ branches/        /branches, /:slug          with Leaflet map
├─ packages/        /packages                  compare up to three
├─ appointment/     /appointment               4-step wizard, rules in booking-logic.ts
├─ blog/            /blog, /:slug              from public/content/blog/*.md
├─ careers/         /careers
├─ contact/         /contact
├─ legal/           /privacy, /terms, /patient-rights   from public/content/pages/*.md
├─ not-found/       404 page
└─ dev-ui/          /dev/ui                    living UI kit (development builds only)
```

Rules: a feature may import from `@core` and `@shared`, never from another feature.
Only page components inject services; their child sections receive data as inputs.
