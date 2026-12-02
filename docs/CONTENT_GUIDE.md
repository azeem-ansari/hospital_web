# Content Guide

Everything on the website — the hospital's name, colours, phone numbers, doctors, specialities,
hospitals, packages, articles — is edited in plain files in `public/content/`. No coding needed.

After editing, run `npm run validate`. It checks every file and tells you exactly what to fix,
for example `doctors.json → dr-asha-verma → specialities: unknown speciality "cardio"`.

## Quick reference

| I want to…                                                                 | Edit                                                                                                      | Notes                                                                                |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Rename the hospital, change the tagline or "about" text                    | `site.config.json` → `brand`                                                                              | The browser icon and share image update on the next build                            |
| Change brand colours or corner roundness                                   | `site.config.json` → `theme`                                                                              | Colours as `#RRGGBB`                                                                 |
| Use our own logo                                                           | put the file in `public/logo/`, set `brand.logo` to e.g. `/logo/logo.svg` (and `logoDark` for the footer) | SVG or PNG, about 180 × 44 px                                                        |
| Change phone numbers, WhatsApp, email, address                             | `site.config.json` → `contact`                                                                            | WhatsApp: digits only with country code, e.g. `919800000000`                         |
| Choose where bookings and enquiries go                                     | `site.config.json` → `forms.provider`                                                                     | `whatsapp`, `web3forms` (email, needs a free key from web3forms.com) or `email-link` |
| Show or hide the blog, careers, symptom finder, WhatsApp button, dark mode | `site.config.json` → `features`                                                                           | `true` / `false`                                                                     |
| Change the menus                                                           | `site.config.json` → `navigation`                                                                         | `source: "specialities"` fills a menu automatically                                  |
| Add or edit a doctor                                                       | `doctors.json`                                                                                            | see below                                                                            |
| Add a speciality                                                           | `specialities.json`                                                                                       | `symptoms` power the symptom finder                                                  |
| Add a hospital or clinic                                                   | `branches.json`                                                                                           | map pin uses `coordinates`                                                           |
| Add a health package                                                       | `packages.json`                                                                                           | `price` must not exceed `mrp`                                                        |
| Add a patient story                                                        | `testimonials.json`                                                                                       | first name and initial only, with consent                                            |
| Change homepage slides, numbers, highlights or section order               | `home.json`                                                                                               | set `"enabled": false` to hide a section                                             |
| Edit the About page                                                        | `about.json`                                                                                              |                                                                                      |
| Add or close a job                                                         | `careers.json`                                                                                            | `branch` must be a branch slug                                                       |
| Write an article                                                           | new file in `blog/`                                                                                       | see below                                                                            |
| Edit privacy policy, terms, patient rights                                 | `pages/*.md`                                                                                              |                                                                                      |

## Slugs

A **slug** is the short web name of an item, in lower case with hyphens: `dr-asha-verma`,
`cardiology`, `hazratganj-lucknow`. It appears in the page address
(`/doctors/dr-asha-verma`) and is how files refer to each other. Once a page is live, avoid
changing its slug — old links would stop working.

## Adding a doctor

Copy an existing doctor in `doctors.json` and change the values:

```json
{
  "slug": "dr-asha-verma",
  "name": "Dr. Asha Verma",
  "gender": "female",
  "photo": { "src": "doctors/asha-verma", "alt": "Dr. Asha Verma smiling in her clinic" },
  "designation": "Consultant Dermatologist",
  "qualifications": ["MBBS", "MD (Dermatology)"],
  "experienceYears": 9,
  "languages": ["English", "Hindi"],
  "specialities": ["dermatology"],
  "branches": ["gomti-nagar-lucknow"],
  "schedule": [
    {
      "branch": "gomti-nagar-lucknow",
      "days": ["mon", "wed", "fri"],
      "start": "10:00",
      "end": "14:00"
    }
  ],
  "bio": ["First paragraph.", "Second paragraph."],
  "expertise": ["Acne", "Psoriasis"],
  "consultationFee": 700
}
```

- `specialities` and `branches` use slugs from `specialities.json` and `branches.json`.
- `schedule` times are 24-hour (`"14:00"` = 2 pm). They decide which days and times can be
  booked online.
- `photo` is optional; without it, the doctor's initials are shown.
- `"featured": true` shows the doctor first.

The doctor gets a profile page, appears in the directory, the speciality page, the branch page,
the booking wizard and site search — automatically.

## Photos

1. Save the original photo (at least 2400 px wide) in `assets-src/images/<folder>/`,
   e.g. `assets-src/images/doctors/asha-verma.jpg`.
2. Run `npm run images`. Small, fast versions are created automatically.
3. Refer to it in content as `{ "src": "doctors/asha-verma", "alt": "describe the picture" }`.
4. Add the photo's source to `CREDITS.md`.

Always write useful `alt` text: it is read aloud to blind visitors and helps search engines.

## Writing an article

Create `public/content/blog/<slug>.md`:

```markdown
---
title: Five ways to protect your kidneys
date: 2026-12-15
author: dr-pooja-malhotra
tags: [Kidneys, Prevention]
excerpt: One or two sentences shown on cards and in search results.
cover: blog/kidney-care
coverAlt: Doctor explaining a kidney model to a patient
---

Write the article here in Markdown: ## for headings, - for bullet points, **bold** for emphasis.
```

`author` must be a doctor's slug. `cover` and `coverAlt` are optional. The article appears in
the health library and on the homepage on the next build.

## Publishing changes

Run `npm run build` (or let the hosting service build after you push). The build stops with a
clear message if any file has a mistake, so a broken file never reaches the live site.
