/*
 * Creates the brand files every page links to, from site.config.json, so changing the
 * hospital's name or colours updates them automatically:
 *
 *   public/brand/favicon.svg         browser tab icon
 *   public/brand/favicon.ico         48 px PNG (for browsers that ask for /favicon.ico)
 *   public/brand/apple-touch-icon.png 180 px, home-screen icon on iPhone / iPad
 *   public/brand/icon-192.png, icon-512.png   Android / installable web app icons
 *   public/brand/og-default.jpg      1200 × 630 picture shown when a page is shared
 *   public/brand/site.webmanifest    name, colours and icons for "Add to home screen"
 *
 * Run:  npm run brand   (runs automatically before start and build)
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import type { SiteConfig } from '../src/app/core/models/site-config.model.ts';

const root = join(import.meta.dirname, '..');
const outDir = join(root, 'public', 'brand');
const config = JSON.parse(
  readFileSync(join(root, 'public', 'content', 'site.config.json'), 'utf8'),
) as SiteConfig;
const { primary, secondary, accent } = config.theme;

const escapeXml = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]!,
  );

/** The same mark as the logo component: rounded square, medical cross, pulse line. */
function markSvg(size: number, radius = 12): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="${size}" height="${size}">
  <rect width="40" height="40" rx="${radius}" fill="${primary}"/>
  <path d="M16.5 9h7v7.5H31v7h-7.5V31h-7v-7.5H9v-7h7.5z" fill="#ffffff" fill-opacity="0.18" stroke="#ffffff" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M9 20h6l2.5-4 4 8 2.5-4H31" fill="none" stroke="${accent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
}

function ogSvg(): string {
  const name = escapeXml(config.brand.name);
  const tagline = escapeXml(config.brand.tagline);
  const phone = escapeXml(`Emergency 24 × 7: ${config.contact.emergency}`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${primary}"/>
      <stop offset="1" stop-color="${secondary}"/>
    </linearGradient>
    <pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="2" fill="#ffffff" fill-opacity="0.08"/>
    </pattern>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#dots)"/>
  <circle cx="1040" cy="120" r="260" fill="#ffffff" fill-opacity="0.06"/>
  <circle cx="1040" cy="120" r="170" fill="none" stroke="#ffffff" stroke-opacity="0.15" stroke-width="2"/>
  <g transform="translate(90 150) scale(3.2)">${markSvg(40).replace(/<\/?svg[^>]*>/g, '')}</g>
  <text x="90" y="380" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="76" font-weight="800" fill="#ffffff">${name}</text>
  <text x="90" y="450" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="38" fill="#ffffff" fill-opacity="0.85">${tagline}</text>
  <rect x="90" y="500" width="${Math.min(phone.length * 16 + 60, 900)}" height="64" rx="32" fill="${accent}"/>
  <text x="120" y="542" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="28" font-weight="700" fill="#1a1205">${phone}</text>
</svg>`;
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'favicon.svg'), markSvg(40));

const icon = (size: number, radius = 12) => sharp(Buffer.from(markSvg(size, radius))).png();
await icon(48).toFile(join(outDir, 'favicon.ico'));
await icon(180, 0).toFile(join(outDir, 'apple-touch-icon.png'));
await icon(192).toFile(join(outDir, 'icon-192.png'));
await icon(512).toFile(join(outDir, 'icon-512.png'));
await sharp(Buffer.from(ogSvg())).jpeg({ quality: 88 }).toFile(join(outDir, 'og-default.jpg'));

writeFileSync(
  join(outDir, 'site.webmanifest'),
  JSON.stringify(
    {
      name: config.brand.name,
      short_name: config.brand.shortName,
      description: config.seo.defaultDescription,
      start_url: '../', // paths are relative to brand/, so any base path works
      display: 'standalone',
      background_color: '#ffffff',
      theme_color: primary,
      icons: [
        { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    null,
    2,
  ),
);

console.log(`✔ Brand assets generated for "${config.brand.name}".`);
