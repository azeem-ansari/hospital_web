import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArticleMeta, Doctor, HomeSection } from '@core/models/content.models';
import { ArticleCardComponent } from '@shared/cards/article-card/article-card.component';
import { ButtonDirective } from '@shared/directives/button.directive';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { SectionHeaderComponent } from '@shared/ui/section-header/section-header.component';

/** Latest three health-library articles. */
@Component({
  selector: 'app-articles-section',
  imports: [
    RouterLink,
    ArticleCardComponent,
    ButtonDirective,
    IconComponent,
    SectionHeaderComponent,
  ],
  template: `
    @let s = section();
    <section class="section section--muted" aria-labelledby="articles-title">
      <div class="container">
        <app-section-header
          titleId="articles-title"
          [eyebrow]="s.eyebrow ?? ''"
          [title]="s.title ?? ''"
          [subtitle]="s.subtitle ?? ''"
        >
          <a appButton variant="outline" routerLink="/blog">
            All articles
            <app-icon class="btn__arrow" name="arrow-right" size="18" />
          </a>
        </app-section-header>
        <div class="grid grid--3">
          @for (article of latest(); track article.slug) {
            <app-article-card
              [article]="article"
              [authorName]="authorNames().get(article.author) ?? ''"
            />
          }
        </div>
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticlesSectionComponent {
  readonly section = input.required<HomeSection>();
  readonly articles = input.required<ArticleMeta[]>();
  readonly doctors = input<Doctor[]>([]);

  protected readonly latest = computed(() => this.articles().slice(0, 3));
  protected readonly authorNames = computed(
    () => new Map(this.doctors().map((d) => [d.slug, d.name])),
  );
}
