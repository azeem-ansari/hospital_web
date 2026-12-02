import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  provideAppInitializer,
} from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { SiteConfigService } from '@core/config/site-config.service';
import { provideAppImages } from '@core/images/image-loader';
import { SiteConfig } from '@core/models/site-config.model';
import siteConfigJson from '../../public/content/site.config.json';

/** The real site.config.json, so tests also prove the shipped config is usable. */
export const testSiteConfig = siteConfigJson as SiteConfig;

/**
 * Providers most component tests need: the site config (already loaded),
 * an empty router and HttpClient.
 */
export function provideTestingDefaults(config: SiteConfig = testSiteConfig): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideRouter([]),
    provideHttpClient(),
    ...provideAppImages(),
    provideAppInitializer(() => inject(SiteConfigService).use(structuredClone(config))),
  ]);
}
