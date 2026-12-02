/*
 * Turns Markdown content into JSON the site can load:
 *
 *   public/content/blog/*.md   → public/content/blog/index.json  (list, newest first)
 *                              → public/content/blog/<slug>.json (one per article)
 *   public/content/pages/*.md  → public/content/pages/<slug>.json
 *
 * Each Markdown file starts with front matter between --- lines, e.g.
 *
 *   ---
 *   title: Warning signs of a heart attack
 *   date: 2026-10-12
 *   author: dr-arvind-mehrotra
 *   tags: [Heart, Emergency]
 *   excerpt: One or two sentences for cards and search results.
 *   cover: blog/heart-attack          (optional, image name or https URL)
 *   coverAlt: Doctor checking an ECG   (required when cover is set)
 *   ---
 *
 * Run:  npm run content   (runs automatically before start, test and build)
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { marked } from 'marked';

const root = join(import.meta.dirname, '..');
const contentDir = join(root, 'public', 'content');
const errors: string[] = [];

type FrontMatter = Record<string, string | string[]>;

/** Minimal front-matter reader: "key: value" lines and "[a, b]" lists. */
function parse(file: string): { meta: FrontMatter; body: string } {
  const text = readFileSync(file, 'utf8').replace(/^﻿/, '').replace(/\r\n/g, '\n');
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(text);
  if (!match) {
    errors.push(`${basename(file)}: missing front matter (--- … --- at the top)`);
    return { meta: {}, body: text };
  }
  const meta: FrontMatter = {};
  for (const line of match[1].split('\n')) {
    const m = /^([A-Za-z]+):\s*(.*)$/.exec(line.trim());
    if (!m) continue;
    const raw = m[2].trim().replace(/^["']|["']$/g, '');
    meta[m[1]] = /^\[.*\]$/.test(raw)
      ? raw
          .slice(1, -1)
          .split(',')
          .map((s) => s.trim().replace(/^["']|["']$/g, ''))
          .filter(Boolean)
      : raw;
  }
  return { meta, body: match[2] };
}

const str = (meta: FrontMatter, key: string) =>
  typeof meta[key] === 'string' ? (meta[key] as string) : '';
const list = (meta: FrontMatter, key: string) =>
  Array.isArray(meta[key]) ? (meta[key] as string[]) : [];

function requireFields(file: string, meta: FrontMatter, keys: string[]): void {
  for (const key of keys) {
    if (!str(meta, key)) errors.push(`${file}: front matter "${key}" is required`);
  }
  const date = str(meta, 'date') || str(meta, 'updated');
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date))
    errors.push(`${file}: dates must look like 2026-10-12`);
}

function markdownFiles(dir: string): string[] {
  return existsSync(dir)
    ? readdirSync(dir)
        .filter((f) => f.endsWith('.md'))
        .map((f) => join(dir, f))
    : [];
}

// ---- Blog ----
const doctorSlugs = new Set(
  (JSON.parse(readFileSync(join(contentDir, 'doctors.json'), 'utf8')) as { slug: string }[]).map(
    (d) => d.slug,
  ),
);
const blogDir = join(contentDir, 'blog');
const index = markdownFiles(blogDir).map((file) => {
  const name = basename(file);
  const slug = name.replace(/\.md$/, '');
  const { meta, body } = parse(file);
  requireFields(name, meta, ['title', 'date', 'author', 'excerpt']);
  if (str(meta, 'author') && !doctorSlugs.has(str(meta, 'author'))) {
    errors.push(`${name}: author "${str(meta, 'author')}" is not a doctor slug in doctors.json`);
  }
  if (str(meta, 'cover') && !str(meta, 'coverAlt'))
    errors.push(`${name}: add coverAlt for the cover image`);

  const words = body.split(/\s+/).filter(Boolean).length;
  const article = {
    slug,
    title: str(meta, 'title'),
    excerpt: str(meta, 'excerpt'),
    date: str(meta, 'date'),
    author: str(meta, 'author'),
    tags: list(meta, 'tags'),
    ...(str(meta, 'cover')
      ? { cover: { src: str(meta, 'cover'), alt: str(meta, 'coverAlt') } }
      : {}),
    readingMinutes: Math.max(1, Math.round(words / 200)),
  };
  writeFileSync(
    join(blogDir, `${slug}.json`),
    JSON.stringify({ ...article, html: marked.parse(body, { async: false }) }),
  );
  return article;
});
index.sort((a, b) => b.date.localeCompare(a.date));
writeFileSync(join(blogDir, 'index.json'), JSON.stringify(index, null, 2));

// ---- Pages ----
const pagesDir = join(contentDir, 'pages');
const pages = markdownFiles(pagesDir).map((file) => {
  const name = basename(file);
  const slug = name.replace(/\.md$/, '');
  const { meta, body } = parse(file);
  requireFields(name, meta, ['title', 'description', 'updated']);
  writeFileSync(
    join(pagesDir, `${slug}.json`),
    JSON.stringify({
      slug,
      title: str(meta, 'title'),
      description: str(meta, 'description'),
      updated: str(meta, 'updated'),
      html: marked.parse(body, { async: false }),
    }),
  );
  return slug;
});

if (errors.length) {
  console.error(`\n✖ Markdown content has ${errors.length} problem(s):\n`);
  for (const error of errors) console.error(`  • ${error}`);
  process.exit(1);
}
console.log(`✔ Markdown: ${index.length} articles, ${pages.length} pages.`);
