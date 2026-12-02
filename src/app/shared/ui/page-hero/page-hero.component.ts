import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface Crumb {
  label: string;
  /** Leave out for the current page. */
  path?: string;
}

/**
 * Top band of every inner page: breadcrumb, title, intro and optional actions.
 *
 *   <app-page-hero title="Find a doctor" lead="…" [crumbs]="[{ label: 'Doctors' }]">
 *     <a appButton routerLink="/appointment">Book</a>
 *   </app-page-hero>
 */
@Component({
  selector: 'app-page-hero',
  imports: [RouterLink],
  template: `
    <section class="page-hero">
      <div class="container page-hero__inner">
        <div class="page-hero__text">
          <nav aria-label="Breadcrumb">
            <ol class="breadcrumb">
              <li><a routerLink="/">Home</a></li>
              @for (crumb of crumbs(); track crumb.label; let last = $last) {
                <li>
                  @if (crumb.path && !last) {
                    <a [routerLink]="crumb.path">{{ crumb.label }}</a>
                  } @else {
                    <span aria-current="page">{{ crumb.label }}</span>
                  }
                </li>
              }
            </ol>
          </nav>
          @if (eyebrow()) {
            <p class="eyebrow">{{ eyebrow() }}</p>
          }
          <h1>{{ title() }}</h1>
          @if (lead()) {
            <p class="lead">{{ lead() }}</p>
          }
          <div class="page-hero__actions"><ng-content /></div>
        </div>
        <div class="page-hero__aside"><ng-content select="[pageHeroAside]" /></div>
      </div>
    </section>
  `,
  styles: `
    @use 'mixins' as *;

    .page-hero__inner {
      display: grid;
      gap: var(--space-8);
      align-items: center;

      @include up(lg) {
        grid-template-columns: 1.3fr 0.7fr;
      }
    }

    .page-hero__actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-3);
      margin-top: var(--space-6);

      &:empty {
        display: none;
      }
    }

    .page-hero__aside:empty {
      display: none;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageHeroComponent {
  readonly title = input.required<string>();
  readonly lead = input('');
  readonly eyebrow = input('');
  readonly crumbs = input<Crumb[]>([]);
}
