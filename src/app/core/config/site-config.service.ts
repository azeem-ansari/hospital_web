import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { SiteConfig } from '@core/models/site-config.model';
import { CONTENT_BASE_URL } from './content-base-url.token';

/**
 * Loads site.config.json once at start-up and exposes it as signals.
 * Every component reads brand name, contacts, menus and feature flags from here.
 */
@Injectable({ providedIn: 'root' })
export class SiteConfigService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(CONTENT_BASE_URL);
  private readonly state = signal<SiteConfig | null>(null);

  /** The whole configuration. Throws if read before load() finished (a programming error). */
  readonly config = computed(() => {
    const config = this.state();
    if (!config) {
      throw new Error('SiteConfigService: config read before it was loaded.');
    }
    return config;
  });

  readonly brand = computed(() => this.config().brand);
  readonly theme = computed(() => this.config().theme);
  readonly contact = computed(() => this.config().contact);
  readonly links = computed(() => this.config().links);
  readonly features = computed(() => this.config().features);
  readonly forms = computed(() => this.config().forms);
  readonly navigation = computed(() => this.config().navigation);
  readonly social = computed(() => this.config().social);
  readonly seo = computed(() => this.config().seo);

  /** Called once by the app initializer. */
  async load(): Promise<SiteConfig> {
    const config = await firstValueFrom(
      this.http.get<SiteConfig>(`${this.baseUrl}/site.config.json`),
    );
    this.state.set(config);
    return config;
  }

  /** Replace the configuration directly (used by tests and previews). */
  use(config: SiteConfig): void {
    this.state.set(config);
  }
}
