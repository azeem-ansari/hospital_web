import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HomeSection, Speciality } from '@core/models/content.models';
import { SpecialityCardComponent } from '@shared/cards/speciality-card/speciality-card.component';
import { ButtonDirective } from '@shared/directives/button.directive';
import { RevealDirective } from '@shared/directives/reveal.directive';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { SectionHeaderComponent } from '@shared/ui/section-header/section-header.component';

/** Grid of featured specialities with a link to the full list. */
@Component({
  selector: 'app-specialities-section',
  imports: [
    RouterLink,
    SpecialityCardComponent,
    ButtonDirective,
    RevealDirective,
    IconComponent,
    SectionHeaderComponent,
  ],
  template: `
    @let s = section();
    <section class="section section--muted" aria-labelledby="specialities-title">
      <div class="container">
        <app-section-header
          titleId="specialities-title"
          [eyebrow]="s.eyebrow ?? ''"
          [title]="s.title ?? ''"
          [subtitle]="s.subtitle ?? ''"
        >
          <a appButton variant="outline" routerLink="/specialities">
            All {{ total() }} specialities
            <app-icon class="btn__arrow" name="arrow-right" size="18" />
          </a>
        </app-section-header>
        <ul class="grid grid--4 specialities-list">
          @for (speciality of specialities(); track speciality.slug; let i = $index) {
            <li appReveal [revealDelay]="(i % 4) * 70">
              <app-speciality-card [speciality]="speciality" />
            </li>
          }
        </ul>
      </div>
    </section>
  `,
  styles: `
    .specialities-list {
      margin: 0;
      padding: 0;
      list-style: none;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpecialitiesSectionComponent {
  readonly section = input.required<HomeSection>();
  readonly specialities = input.required<Speciality[]>();
  readonly total = input(0);
}
