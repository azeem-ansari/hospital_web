import { Injectable, computed, inject, signal } from '@angular/core';
import { FEATURE_PATHS } from '@core/config/feature.guard';
import { SiteConfigService } from '@core/config/site-config.service';
import { FeatureFlags, FooterColumn, NavItem, NavLink } from '@core/models/site-config.model';

type NavSource = NonNullable<NavItem['source']>;

/**
 * Builds the header and footer menus from site.config.json.
 * - Items with a `source` (e.g. "specialities") get their links from content, so a new
 *   speciality or branch shows up in the menus automatically.
 * - Links to switched-off features (blog, careers) are hidden.
 */
@Injectable({ providedIn: 'root' })
export class NavigationService {
  private readonly siteConfig = inject(SiteConfigService);
  private readonly sourceLinks = signal<Record<NavSource, NavLink[]>>({
    specialities: [],
    branches: [],
  });

  /** Paths of features that are switched off. */
  private readonly hiddenPaths = computed(() => {
    const features = this.siteConfig.features();
    return (Object.entries(FEATURE_PATHS) as [keyof FeatureFlags, string][])
      .filter(([flag]) => !features[flag])
      .map(([, path]) => path);
  });

  readonly mainMenu = computed<NavItem[]>(() =>
    this.siteConfig
      .navigation()
      .main.filter((item) => this.isVisible(item))
      .map((item) => ({
        ...item,
        children: item.source
          ? this.linksFor(item.source, item.children)
          : item.children?.filter((child) => this.isVisible(child)),
      })),
  );

  readonly footerColumns = computed<FooterColumn[]>(() =>
    this.siteConfig.navigation().footer.map((column) => ({
      ...column,
      links: column.source
        ? this.linksFor(column.source, column.links)
        : column.links.filter((link) => this.isVisible(link)),
    })),
  );

  readonly legalLinks = computed(() => this.siteConfig.navigation().legal);

  /** Provide the links for a content-driven menu (called once content is loaded). */
  setSourceLinks(source: NavSource, links: NavLink[]): void {
    this.sourceLinks.update((current) => ({ ...current, [source]: links }));
  }

  private isVisible(link: NavLink): boolean {
    return !link.path || !this.hiddenPaths().some((hidden) => link.path!.startsWith(hidden));
  }

  private linksFor(source: NavSource, fallback: NavLink[] = []): NavLink[] {
    const links = this.sourceLinks()[source];
    return links.length ? links : fallback;
  }
}
