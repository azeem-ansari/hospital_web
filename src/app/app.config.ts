import { provideHttpClient, withFetch } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import {
  provideClientHydration,
  withEventReplay,
  withIncrementalHydration,
} from '@angular/platform-browser';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { provideSiteConfig } from '@core/config/provide-site-config';
import { provideContent } from '@core/content/provide-content';
import { provideFormGateway } from '@core/forms/provide-form-gateway';
import { provideAppImages } from '@core/images/image-loader';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      // Route params (e.g. :slug) arrive as component inputs.
      withComponentInputBinding(),
      // Scroll to top on navigation, and to #anchors on the same page.
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }),
    ),
    // fetch() lets content requests work while pages are prerendered at build time.
    provideHttpClient(withFetch()),
    // Re-use the prerendered HTML (and the content it fetched) instead of re-drawing the page.
    // Incremental hydration: sections marked "hydrate on viewport" are in the HTML for SEO,
    // but their code only downloads when the visitor scrolls to them.
    provideClientHydration(withEventReplay(), withIncrementalHydration()),
    // Brand, contacts and menus from public/content/site.config.json.
    provideSiteConfig(),
    // Where page content comes from (JSON files today; a CMS or API later).
    provideContent(),
    // Responsive image URLs for local and CDN photos.
    ...provideAppImages(),
    // Where booking and contact forms are delivered (forms.provider in site.config.json).
    ...provideFormGateway(),
  ],
};
