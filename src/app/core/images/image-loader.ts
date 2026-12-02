import { IMAGE_CONFIG, IMAGE_LOADER, ImageLoaderConfig } from '@angular/common';
import { Provider } from '@angular/core';

/** Widths produced by scripts/optimize-images.mjs. Keep both lists in sync. */
export const IMAGE_WIDTHS = [480, 960, 1600, 2400];

/** Smallest generated width that is at least as wide as requested. */
function pickWidth(requested: number | undefined): number {
  if (!requested) return 1600;
  return IMAGE_WIDTHS.find((w) => w >= requested) ?? IMAGE_WIDTHS[IMAGE_WIDTHS.length - 1];
}

/**
 * Builds the URL for each size the browser may download (used by NgOptimizedImage).
 * - Local names ("doctors/asha-verma") → the WebP files from the image pipeline.
 * - Unsplash / Pexels URLs → their CDN resizing parameters.
 * - Any other URL → used as is.
 */
export function appImageLoader({ src, width }: ImageLoaderConfig): string {
  if (/^https?:\/\//.test(src)) {
    const join = src.includes('?') ? '&' : '?';
    if (src.includes('images.unsplash.com')) {
      return `${src}${join}w=${width ?? 1600}&q=78&auto=format&fit=crop`;
    }
    if (src.includes('images.pexels.com')) {
      return `${src}${join}auto=compress&cs=tinysrgb&w=${width ?? 1600}`;
    }
    return src;
  }
  return `images/${src.replace(/^\/+/, '')}-${pickWidth(width)}.webp`;
}

export function provideAppImages(): Provider[] {
  return [
    { provide: IMAGE_LOADER, useValue: appImageLoader },
    { provide: IMAGE_CONFIG, useValue: { breakpoints: IMAGE_WIDTHS } },
  ];
}
