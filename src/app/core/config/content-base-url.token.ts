import { InjectionToken } from '@angular/core';

/**
 * Where the JSON content files are served from.
 * Defaults to content (the public/content folder), relative to <base href> so the
 * site also works under a sub-path such as /hospital_web/. Point it at a CDN or API
 * by providing a different value in app.config.ts.
 */
export const CONTENT_BASE_URL = new InjectionToken<string>('CONTENT_BASE_URL', {
  providedIn: 'root',
  factory: () => 'content',
});
