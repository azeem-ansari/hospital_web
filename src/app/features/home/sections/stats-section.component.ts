import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Stat } from '@core/models/content.models';
import { CountUpDirective } from '@shared/directives/count-up.directive';
import { IconComponent } from '@shared/ui/icon/icon.component';

/** Full-width band of headline numbers that count up when scrolled into view. */
@Component({
  selector: 'app-stats-section',
  imports: [CountUpDirective, IconComponent],
  template: `
    <section class="stats" aria-label="Our numbers">
      <div class="container">
        <ul class="stats__grid">
          @for (stat of stats(); track stat.label) {
            <li class="stats__item">
              <app-icon class="stats__icon" [name]="stat.icon" size="28" />
              <p class="stats__value"><span [appCountUp]="stat.value"></span>{{ stat.suffix }}</p>
              <p class="stats__label">{{ stat.label }}</p>
            </li>
          }
        </ul>
      </div>
    </section>
  `,
  styleUrl: './stats-section.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatsSectionComponent {
  readonly stats = input.required<Stat[]>();
}
