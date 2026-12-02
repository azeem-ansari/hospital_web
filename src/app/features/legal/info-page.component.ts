import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ContentRepository } from '@core/content/content.repository';
import { SeoService } from '@core/seo/seo.service';
import { EmptyStateComponent } from '@shared/ui/empty-state/empty-state.component';
import { PageHeroComponent } from '@shared/ui/page-hero/page-hero.component';

/**
 * Simple content page (privacy policy, terms, patient rights) written in Markdown in
 * public/content/pages/<slug>.md. The slug comes from the route's data.
 */
@Component({
  selector: 'app-info-page',
  imports: [DatePipe, EmptyStateComponent, PageHeroComponent],
  template: `
    @if (page(); as p) {
      <app-page-hero [title]="p.title" [lead]="p.description" [crumbs]="[{ label: p.title }]" />
      <div class="container info">
        <p class="info__updated">Last updated {{ p.updated | date: 'd MMMM y' }}</p>
        <div class="prose" [innerHTML]="p.html"></div>
      </div>
    } @else if (!pageResource.isLoading()) {
      <app-empty-state title="Page not found" text="This page is not available." />
    }
  `,
  styles: `
    .info {
      padding-block: var(--space-10) var(--space-16);
    }

    .info__updated {
      font-size: var(--text-sm);
      color: var(--text-subtle);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InfoPageComponent {
  /** From the route's data, e.g. { slug: 'privacy' }. */
  readonly slug = input.required<string>();

  private readonly content = inject(ContentRepository);
  private readonly seo = inject(SeoService);
  protected readonly pageResource = rxResource({
    params: () => this.slug(),
    stream: ({ params }) => this.content.getPage(params),
  });
  protected readonly page = computed(() => this.pageResource.value());

  constructor() {
    effect(() => {
      if (this.pageResource.isLoading()) return;
      const p = this.page();
      this.seo.update(
        p
          ? {
              title: p.title,
              description: p.description,
              breadcrumbs: [
                { label: 'Home', path: '/' },
                { label: p.title, path: `/${p.slug}` },
              ],
            }
          : { title: 'Page not found', noIndex: true },
      );
    });
  }
}
