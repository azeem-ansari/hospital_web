import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Standard heading block for a page section: eyebrow, title, intro text and
 * an optional action (projected content, e.g. a "View all" link).
 *
 *   <app-section-header eyebrow="Our experts" title="Meet our doctors" subtitle="…">
 *     <a appButton variant="outline" routerLink="/doctors">View all</a>
 *   </app-section-header>
 */
@Component({
  selector: 'app-section-header',
  template: `
    <div class="section-header__text">
      @if (eyebrow()) {
        <p class="eyebrow">{{ eyebrow() }}</p>
      }
      <h2 class="section-header__title" [id]="titleId()">{{ title() }}</h2>
      @if (subtitle()) {
        <p class="section-header__subtitle">{{ subtitle() }}</p>
      }
    </div>
    <div class="section-header__actions"><ng-content /></div>
  `,
  styleUrl: './section-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.section-header--center]': "align() === 'center'" },
})
export class SectionHeaderComponent {
  readonly eyebrow = input('');
  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly align = input<'start' | 'center'>('start');
  /** id for the heading, so the section can use aria-labelledby. */
  readonly titleId = input<string | undefined>(undefined);
}
