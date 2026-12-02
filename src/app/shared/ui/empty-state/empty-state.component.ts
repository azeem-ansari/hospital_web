import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonDirective } from '@shared/directives/button.directive';
import { IconComponent } from '../icon/icon.component';

/** Friendly "nothing here" block, e.g. when a doctor or speciality slug does not exist. */
@Component({
  selector: 'app-empty-state',
  imports: [RouterLink, ButtonDirective, IconComponent],
  template: `
    <div class="empty-state">
      <span class="icon-tile" style="--tile: 72px">
        <app-icon [name]="icon()" size="34" />
      </span>
      <h1>{{ title() }}</h1>
      <p class="lead mx-auto">{{ text() }}</p>
      <a appButton [routerLink]="linkPath()">{{ linkLabel() }}</a>
    </div>
  `,
  styles: `
    .empty-state {
      display: grid;
      justify-items: center;
      gap: var(--space-4);
      padding-block: var(--section-space);
      text-align: center;

      h1 {
        margin: var(--space-4) 0 0;
        font-size: var(--text-3xl);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyStateComponent {
  readonly icon = input('search');
  readonly title = input.required<string>();
  readonly text = input('');
  readonly linkLabel = input('Back to home');
  readonly linkPath = input('/');
}
