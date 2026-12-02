import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Speciality } from '@core/models/content.models';
import { IconComponent } from '@shared/ui/icon/icon.component';

/** Compact speciality tile: icon, name, one-line summary. */
@Component({
  selector: 'app-speciality-card',
  imports: [RouterLink, IconComponent],
  template: `
    @let s = speciality();
    <article class="card card--interactive speciality-card">
      <div class="card__body">
        <span class="icon-tile speciality-card__icon">
          <app-icon [name]="s.icon" size="26" />
        </span>
        <h3 class="card__title">
          <a class="card__link" [routerLink]="['/specialities', s.slug]">{{ s.name }}</a>
        </h3>
        <p class="speciality-card__summary">{{ s.summary }}</p>
        <span class="speciality-card__more">
          Learn more
          <app-icon name="arrow-right" size="16" />
        </span>
      </div>
    </article>
  `,
  styleUrl: './speciality-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpecialityCardComponent {
  readonly speciality = input.required<Speciality>();
}
