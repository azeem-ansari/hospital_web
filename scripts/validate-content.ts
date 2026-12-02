/*
 * Checks every file in public/content/ before a build:
 *   1. each file matches its schema (scripts/content-schemas.ts);
 *   2. slugs are unique and every reference points at something that exists
 *      (doctor → speciality / branch, package → branch …);
 *   3. every icon name exists and every local image file is present.
 *
 * Run:  npm run validate      (also runs automatically before npm run build)
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { z } from 'zod';
import { APP_ICONS } from '../src/app/core/icons/app-icons.ts';
import {
  branchSchema,
  doctorSchema,
  aboutSchema,
  careersSchema,
  homeSchema,
  packageSchema,
  siteConfigSchema,
  specialitySchema,
  testimonialSchema,
} from './content-schemas.ts';

const root = join(import.meta.dirname, '..');
const contentDir = join(root, 'public', 'content');
const imageSourceDir = join(root, 'assets-src', 'images');
const errors: string[] = [];

function load<T>(file: string, schema: z.ZodType<T>): T | undefined {
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(join(contentDir, file), 'utf8'));
  } catch (error) {
    errors.push(`${file}: cannot be read as JSON (${(error as Error).message})`);
    return undefined;
  }
  const result = schema.safeParse(raw);
  if (!result.success) {
    for (const issue of result.error.issues) {
      errors.push(`${file} → ${issue.path.join('.') || '(root)'}: ${issue.message}`);
    }
    return undefined;
  }
  return result.data;
}

function loadList<T extends object>(file: string, item: z.ZodType<T>): T[] {
  const raw = (() => {
    try {
      return JSON.parse(readFileSync(join(contentDir, file), 'utf8')) as unknown;
    } catch (error) {
      errors.push(`${file}: cannot be read as JSON (${(error as Error).message})`);
      return [];
    }
  })();
  if (!Array.isArray(raw)) {
    errors.push(`${file}: must be a list ([ … ])`);
    return [];
  }
  const valid: T[] = [];
  raw.forEach((entry, index) => {
    const result = item.safeParse(entry);
    const label =
      (entry as { slug?: string; id?: string })?.slug ??
      (entry as { id?: string })?.id ??
      `#${index + 1}`;
    if (result.success) {
      valid.push(result.data);
    } else {
      for (const issue of result.error.issues) {
        errors.push(`${file} → ${label} → ${issue.path.join('.') || '(entry)'}: ${issue.message}`);
      }
    }
  });
  return valid;
}

function unique(file: string, keys: string[]): Set<string> {
  const seen = new Set<string>();
  for (const key of keys) {
    if (seen.has(key)) errors.push(`${file}: "${key}" is used more than once`);
    seen.add(key);
  }
  return seen;
}

function refs(where: string, kind: string, values: string[], known: Set<string>): void {
  for (const value of values) {
    if (!known.has(value)) errors.push(`${where}: unknown ${kind} "${value}"`);
  }
}

function icon(where: string, name: string | undefined): void {
  if (name && !APP_ICONS[name]) {
    errors.push(`${where}: unknown icon "${name}" (add it to src/app/core/icons/app-icons.ts)`);
  }
}

function image(where: string, img: { src: string } | undefined): void {
  if (!img || /^https?:\/\//.test(img.src)) return;
  const found = ['jpg', 'jpeg', 'png', 'webp', 'avif'].some((ext) =>
    existsSync(join(imageSourceDir, `${img.src}.${ext}`)),
  );
  if (!found) errors.push(`${where}: image "${img.src}" not found in assets-src/images/`);
}

// ---- Load ----
const config = load('site.config.json', siteConfigSchema);
const home = load('home.json', homeSchema);
const about = load('about.json', aboutSchema);
const careers = load('careers.json', careersSchema);
const specialities = loadList('specialities.json', specialitySchema);
const doctors = loadList('doctors.json', doctorSchema);
const branches = loadList('branches.json', branchSchema);
const packages = loadList('packages.json', packageSchema);
const testimonials = loadList('testimonials.json', testimonialSchema);

// ---- Cross-checks ----
const specialitySlugs = unique(
  'specialities.json',
  specialities.map((s) => s.slug),
);
const branchSlugs = unique(
  'branches.json',
  branches.map((b) => b.slug),
);
unique(
  'doctors.json',
  doctors.map((d) => d.slug),
);
unique(
  'packages.json',
  packages.map((p) => p.slug),
);
unique(
  'testimonials.json',
  testimonials.map((t) => t.id),
);

for (const s of specialities) {
  icon(`specialities.json → ${s.slug}`, s.icon);
  image(`specialities.json → ${s.slug}`, s.image);
}
for (const d of doctors) {
  const where = `doctors.json → ${d.slug}`;
  refs(where, 'speciality', d.specialities, specialitySlugs);
  refs(where, 'branch', d.branches, branchSlugs);
  for (const slot of d.schedule) {
    if (!d.branches.includes(slot.branch)) {
      errors.push(
        `${where}: schedule uses branch "${slot.branch}" that is not in the doctor's branches`,
      );
    }
    if (slot.start >= slot.end)
      errors.push(`${where}: schedule ${slot.start}–${slot.end} ends before it starts`);
  }
  image(where, d.photo);
}
for (const b of branches) {
  refs(`branches.json → ${b.slug}`, 'speciality', b.specialities, specialitySlugs);
  image(`branches.json → ${b.slug}`, b.image);
  b.gallery?.forEach((g) => image(`branches.json → ${b.slug} gallery`, g));
}
for (const p of packages) {
  refs(`packages.json → ${p.slug}`, 'branch', p.branches, branchSlugs);
  image(`packages.json → ${p.slug}`, p.image);
}
for (const t of testimonials) {
  if (t.speciality)
    refs(`testimonials.json → ${t.id}`, 'speciality', [t.speciality], specialitySlugs);
}
if (careers) {
  careers.benefits.forEach((b) => icon(`careers.json → "${b.title}"`, b.icon));
  unique(
    'careers.json',
    careers.openings.map((o) => o.id),
  );
  careers.openings.forEach((o) =>
    refs(`careers.json → ${o.id}`, 'branch', [o.branch], branchSlugs),
  );
}
if (about) {
  [...about.values, ...about.accreditations].forEach((h) =>
    icon(`about.json → "${h.title}"`, h.icon),
  );
  about.leadership.forEach((l) => image(`about.json → ${l.name}`, l.photo));
  image('about.json', about.image);
}
if (home) {
  home.hero.forEach((slide, i) => {
    icon(`home.json → hero ${i + 1}`, slide.icon);
    image(`home.json → hero ${i + 1}`, slide.image);
  });
  home.stats.forEach((s) => icon(`home.json → stats "${s.label}"`, s.icon));
  home.highlights.forEach((h) => icon(`home.json → highlights "${h.title}"`, h.icon));
}
if (config) {
  for (const item of config.navigation.main) {
    icon(`site.config.json → navigation "${item.label}"`, item.icon);
    item.children?.forEach((child) =>
      icon(`site.config.json → navigation "${child.label}"`, child.icon),
    );
  }
}

// ---- Report ----
if (errors.length) {
  console.error(`\n✖ Content check found ${errors.length} problem(s):\n`);
  for (const error of errors) console.error(`  • ${error}`);
  console.error('');
  process.exit(1);
}
console.log(
  `✔ Content OK: ${specialities.length} specialities, ${doctors.length} doctors, ` +
    `${branches.length} branches, ${packages.length} packages, ${testimonials.length} testimonials.`,
);
