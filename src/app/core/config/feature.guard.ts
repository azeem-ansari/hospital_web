import { inject } from '@angular/core';
import { CanMatchFn } from '@angular/router';
import { FeatureFlags } from '@core/models/site-config.model';
import { SiteConfigService } from './site-config.service';

/**
 * Route guard for optional sections. When a feature is switched off in
 * site.config.json, its pages are not matched and the visitor sees the 404 page.
 *
 *   { path: 'blog', canMatch: [featureEnabled('blog')], … }
 */
export function featureEnabled(flag: keyof FeatureFlags): CanMatchFn {
  return () => inject(SiteConfigService).features()[flag];
}

/** Site paths that belong to a switchable feature. */
export const FEATURE_PATHS: Partial<Record<keyof FeatureFlags, string>> = {
  blog: '/blog',
  careers: '/careers',
};
