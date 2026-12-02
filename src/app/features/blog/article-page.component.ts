import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ContentRepository } from '@core/content/content.repository';
import { DirectoryService } from '@core/content/directory.service';
import { SeoService } from '@core/seo/seo.service';
import { ArticleCardComponent } from '@shared/cards/article-card/article-card.component';
import { ButtonDirective } from '@shared/directives/button.directive';
import { EmptyStateComponent } from '@shared/ui/empty-state/empty-state.component';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { MediaComponent } from '@shared/ui/media/media.component';
import { initialsOf } from '@shared/utils/text';

/** One health-library article with its author and related reading. */
@Component({
  selector: 'app-article-page',
  imports: [
    DatePipe,
    RouterLink,
    ArticleCardComponent,
    ButtonDirective,
    EmptyStateComponent,
    IconComponent,
    MediaComponent,
  ],
  templateUrl: './article-page.component.html',
  styleUrl: './article-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticlePageComponent {
  /** Route parameter :slug. */
  readonly slug = input.required<string>();

  private readonly content = inject(ContentRepository);
  private readonly seo = inject(SeoService);

  protected readonly articleResource = rxResource({
    params: () => this.slug(),
    stream: ({ params }) => this.content.getArticle(params),
  });
  protected readonly article = computed(() => this.articleResource.value());
  private readonly doctors = toSignal(inject(DirectoryService).doctors$, { initialValue: [] });
  private readonly articles = toSignal(this.content.getArticles(), { initialValue: [] });

  protected readonly author = computed(() =>
    this.doctors().find((d) => d.slug === this.article()?.author),
  );
  protected readonly related = computed(() => {
    const current = this.article();
    if (!current) return [];
    return this.articles()
      .filter((a) => a.slug !== current.slug)
      .sort(
        (a, b) =>
          b.tags.filter((t) => current.tags.includes(t)).length -
          a.tags.filter((t) => current.tags.includes(t)).length,
      )
      .slice(0, 3);
  });
  protected readonly shareLinks = computed(() => {
    const article = this.article();
    if (!article) return [];
    const url = encodeURIComponent(this.seo.absolute(`/blog/${article.slug}`));
    const text = encodeURIComponent(article.title);
    return [
      { label: 'WhatsApp', icon: 'message-circle', href: `https://wa.me/?text=${text}%20${url}` },
      {
        label: 'Facebook',
        icon: 'facebook',
        href: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      },
      {
        label: 'LinkedIn',
        icon: 'linkedin',
        href: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      },
    ];
  });
  protected readonly initials = initialsOf;

  constructor() {
    effect(() => {
      if (this.articleResource.isLoading()) return;
      const a = this.article();
      if (!a) {
        this.seo.update({ title: 'Article not found', noIndex: true });
        return;
      }
      this.seo.update({
        title: a.title,
        description: a.excerpt,
        image: a.cover?.src,
        breadcrumbs: [
          { label: 'Home', path: '/' },
          { label: 'Health library', path: '/blog' },
          { label: a.title, path: `/blog/${a.slug}` },
        ],
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'MedicalWebPage',
          headline: a.title,
          description: a.excerpt,
          datePublished: a.date,
          keywords: a.tags.join(', '),
          author: this.author()
            ? {
                '@type': 'Physician',
                name: this.author()?.name,
                url: this.seo.absolute(`/doctors/${a.author}`),
              }
            : undefined,
        },
      });
    });
  }
}
