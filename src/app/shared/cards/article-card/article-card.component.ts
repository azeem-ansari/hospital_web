import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArticleMeta } from '@core/models/content.models';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { MediaComponent } from '@shared/ui/media/media.component';

/** Health-library article card. */
@Component({
  selector: 'app-article-card',
  imports: [DatePipe, RouterLink, IconComponent, MediaComponent],
  template: `
    @let a = article();
    <article class="card card--interactive article-card">
      <app-media
        [image]="a.cover"
        icon="book-open"
        ratio="16/9"
        sizes="(min-width: 1024px) 30vw, 90vw"
        tone="accent"
      />
      <div class="card__body">
        <div class="article-card__tags">
          @for (tag of a.tags.slice(0, 2); track tag) {
            <span class="badge">{{ tag }}</span>
          }
        </div>
        <h3 class="card__title">
          <a class="card__link" [routerLink]="['/blog', a.slug]">{{ a.title }}</a>
        </h3>
        <p class="article-card__excerpt">{{ a.excerpt }}</p>
        <p class="article-card__meta">
          @if (authorName()) {
            <span>{{ authorName() }}</span> ·
          }
          <time [attr.datetime]="a.date">{{ a.date | date: 'd MMM y' }}</time> ·
          <span><app-icon name="clock" size="14" /> {{ a.readingMinutes }} min read</span>
        </p>
      </div>
    </article>
  `,
  styles: `
    :host {
      display: block;
      height: 100%;
    }

    .article-card {
      height: 100%;
    }

    .article-card__tags {
      display: flex;
      gap: var(--space-2);
    }

    .card__title a {
      color: var(--text);
      text-decoration: none;
    }

    .article-card__excerpt {
      flex: 1;
      margin: 0;
      font-size: var(--text-sm);
      color: var(--text-muted);
    }

    .article-card__meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-1);
      margin: var(--space-2) 0 0;
      font-size: var(--text-xs);
      color: var(--text-subtle);

      span {
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticleCardComponent {
  readonly article = input.required<ArticleMeta>();
  readonly authorName = input('');
}
