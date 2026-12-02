/*
 * Turns every original photo in assets-src/images/ into small, sharp WebP files
 * in public/images/, at the widths the site requests (see core/images/image-loader.ts).
 *
 *   assets-src/images/doctors/asha-verma.jpg
 *     → public/images/doctors/asha-verma-480.webp, -960.webp, -1600.webp, -2400.webp
 *
 * Content then refers to the image by name: { "src": "doctors/asha-verma", "alt": "…" }.
 * Only new or changed photos are processed, so the script is quick to re-run.
 *
 * Run:  npm run images
 */
import { mkdirSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, relative } from 'node:path';
import sharp from 'sharp';

/** Keep in sync with IMAGE_WIDTHS in src/app/core/images/image-loader.ts. */
const WIDTHS = [480, 960, 1600, 2400];
const QUALITY = 78;
const SOURCE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.tif', '.tiff']);

const root = join(import.meta.dirname, '..');
const sourceDir = join(root, 'assets-src', 'images');
const outputDir = join(root, 'public', 'images');

function listImages(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return listImages(full);
    return SOURCE_EXTENSIONS.has(extname(entry.name).toLowerCase()) ? [full] : [];
  });
}

function isFresh(source, outputs) {
  const sourceTime = statSync(source).mtimeMs;
  return outputs.every((output) => {
    try {
      return statSync(output).mtimeMs >= sourceTime;
    } catch {
      return false;
    }
  });
}

let processed = 0;
let skipped = 0;
const sources = listImages(sourceDir);

for (const source of sources) {
  const name = relative(sourceDir, source)
    .replace(/\\/g, '/')
    .replace(/\.[^.]+$/, '');
  const outputs = WIDTHS.map((width) => join(outputDir, `${name}-${width}.webp`));
  if (isFresh(source, outputs)) {
    skipped++;
    continue;
  }
  mkdirSync(dirname(outputs[0]), { recursive: true });
  const { width: originalWidth } = await sharp(source).metadata();
  if (originalWidth && originalWidth < 1600) {
    console.warn(
      `  ! ${name}: only ${originalWidth}px wide — use at least 2400px for sharp results`,
    );
  }
  await Promise.all(
    WIDTHS.map((width, i) =>
      sharp(source)
        .rotate() // respect camera orientation
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: QUALITY, effort: 5 })
        .toFile(outputs[i]),
    ),
  );
  processed++;
  console.log(`  ✔ ${name}`);
}

console.log(
  sources.length
    ? `Images: ${processed} optimised, ${skipped} already up to date.`
    : 'Images: no originals found in assets-src/images/ yet.',
);
