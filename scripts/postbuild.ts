/*
 * Finishing touches after `ng build`, in dist/hospital-website/browser/:
 *   sitemap.xml  every prerendered page (except the 404 page), for search engines
 *   robots.txt   allows crawling and points to the sitemap
 *   404.html     the not-found page, served by static hosts for unknown URLs
 *   favicon.ico  copied to the site root, where browsers look for it
 *
 * Runs automatically at the end of `npm run build`.
 */
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { SiteConfig } from '../src/app/core/models/site-config.model.ts';

const root = join(import.meta.dirname, '..');
const dist = join(root, 'dist', 'hospital-website');
const browser = join(dist, 'browser');
const config = JSON.parse(
  readFileSync(join(root, 'public', 'content', 'site.config.json'), 'utf8'),
) as SiteConfig;
const siteUrl = config.seo.siteUrl.replace(/\/$/, '');

const { routes } = JSON.parse(readFileSync(join(dist, 'prerendered-routes.json'), 'utf8')) as {
  routes: Record<string, unknown>;
};
const today = new Date().toISOString().slice(0, 10);
const excluded = new Set(['/404']);

/**
 * With --base-href (e.g. /hospital_web/ on GitHub Pages) the route keys include the
 * base path, which siteUrl already ends with. Strip it so URLs are not doubled.
 */
const basePath = new URL(siteUrl).pathname.replace(/\/$/, '');
function sitePath(route: string): string {
  const path = basePath && route.startsWith(basePath) ? route.slice(basePath.length) : route;
  return path || '/';
}

/** Higher priority for the pages people look for most. */
function priority(path: string): string {
  if (path === '/') return '1.0';
  if (['/doctors', '/specialities', '/appointment', '/branches', '/packages'].includes(path))
    return '0.9';
  if (/^\/(doctors|specialities|branches)\//.test(path)) return '0.8';
  return '0.6';
}

const urls = Object.keys(routes)
  .map(sitePath)
  .filter((path) => !excluded.has(path))
  .sort()
  .map(
    (path) =>
      `  <url><loc>${siteUrl}${path === '/' ? '/' : path}</loc><lastmod>${today}</lastmod><priority>${priority(path)}</priority></url>`,
  );

writeFileSync(
  join(browser, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
writeFileSync(
  join(browser, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
);

const notFound = join(browser, '404', 'index.html');
if (existsSync(notFound)) copyFileSync(notFound, join(browser, '404.html'));
const favicon = join(browser, 'brand', 'favicon.ico');
if (existsSync(favicon)) copyFileSync(favicon, join(browser, 'favicon.ico'));

console.log(`✔ Post-build: sitemap.xml (${urls.length} pages), robots.txt, 404.html written.`);
