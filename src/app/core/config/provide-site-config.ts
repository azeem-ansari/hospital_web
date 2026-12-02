import { EnvironmentProviders, inject, provideAppInitializer } from '@angular/core';
import { SiteConfigService } from './site-config.service';
import { ThemeService } from './theme.service';

/**
 * Loads site.config.json before the first render and applies the brand theme.
 * Rendering waits for this, so the header and footer always have their data.
 */
export function provideSiteConfig(): EnvironmentProviders {
  return provideAppInitializer(async () => {
    const siteConfig = inject(SiteConfigService);
    const theme = inject(ThemeService);
    const config = await siteConfig.load();
    theme.applyBrand(config.theme);
    theme.syncColorMode();
  });
}
