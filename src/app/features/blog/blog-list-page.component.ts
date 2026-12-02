import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ContentRepository } from '@core/content/content.repository';
import { SeoService } from '@core/seo/seo.service';
import { ArticleCardComponent } from '@shared/cards/article-card/article-card.component';
import { PageHeroComponent } from '@shared/ui/page-hero/page-hero.component';

/** Health library: all articles, filterable by topic. */
@Component({
  selector: 'app-blog-list-page',
  imports: [ArticleCardComponent, PageHeroComponent],
  template: `
    <app-page-hero
      eyebrow="Health library"
      title="Advice from our doctors"
      lead="Clear, practical health information written and reviewed by our specialists."
      [crumbs]="[{ label: 'Health library' }]"
    />
    <section class="container blog" aria-label="Articles">
      <div class="cluster blog__tags" role="group" aria-label="Filter by topic">
        <button type="button" class="chip" [attr.aria-pressed]="!tag()" (click)="tag.set('')">
          All topics
        </button>
        @for (t of tags(); track t) {
          <button type="button" class="chip" [attr.aria-pressed]="tag() === t" (click)="tag.set(t)">
            {{ t }}
          </button>
        }
      </div>
      <div class="grid grid--3">
        @for (article of visible(); track article.slug) {
          <app-article-card
            [article]="article"
            [authorName]="authorNames().get(article.author) ?? ''"
          />
        }
      </div>
    </section>
  `,
  styles: `
    .blog {
      padding-block: var(--space-10) var(--space-16);
    }

    .blog__tags {
      margin-bottom: var(--space-8);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlogListPageComponent {
  private readonly content = inject(ContentRepository);
  private readonly articles = toSignal(this.content.getArticles(), { initialValue: [] });
  private readonly doctors = toSignal(this.content.getDoctors(), { initialValue: [] });

  protected readonly tag = signal('');
  protected readonly tags = computed(() =>
    [...new Set(this.articles().flatMap((a) => a.tags))].sort(),
  );
  protected readonly visible = computed(() =>
    this.articles().filter((a) => !this.tag() || a.tags.includes(this.tag())),
  );
  protected readonly authorNames = computed(
    () => new Map(this.doctors().map((d) => [d.slug, d.name])),
  );

  constructor() {
    inject(SeoService).update({
      title: 'Health library',
      description:
        'Doctor-written articles on heart health, diabetes, pregnancy, joints, stroke and preventive care.',
      breadcrumbs: [
        { label: 'Home', path: '/' },
        { label: 'Health library', path: '/blog' },
      ],
    });
  }
}
