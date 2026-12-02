# assets-src

Original, full-quality photos go here (at least 2400 px wide), grouped by folder:
`hero/`, `doctors/`, `specialities/`, `branches/`, `packages/`, `blog/`, `leaders/`.

`npm run images` turns each one into WebP files at 480, 960, 1600 and 2400 px inside
`public/images/` (only new or changed photos are processed). Never edit `public/images/` by hand.

Refer to a photo in content by its folder and name, without the extension:

```json
{ "src": "doctors/asha-verma", "alt": "Dr. Asha Verma in her clinic" }
```

Use only photos you own or that have a free commercial licence (Unsplash, Pexels), and record
each source in `CREDITS.md`.
