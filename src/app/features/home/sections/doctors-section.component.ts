import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DoctorView } from '@core/content/directory.service';
import { HomeSection, Speciality } from '@core/models/content.models';
import { DoctorCardComponent } from '@shared/cards/doctor-card/doctor-card.component';
import { ButtonDirective } from '@shared/directives/button.directive';
import { CarouselComponent } from '@shared/ui/carousel/carousel.component';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { SectionHeaderComponent } from '@shared/ui/section-header/section-header.component';

/** Doctor carousel with quick speciality filter chips. */
@Component({
  selector: 'app-doctors-section',
  imports: [
    RouterLink,
    DoctorCardComponent,
    ButtonDirective,
    CarouselComponent,
    IconComponent,
    SectionHeaderComponent,
  ],
  template: `
    @let s = section();
    <section class="section section--muted" aria-labelledby="doctors-title">
      <div class="container">
        <app-section-header
          titleId="doctors-title"
          [eyebrow]="s.eyebrow ?? ''"
          [title]="s.title ?? ''"
          [subtitle]="s.subtitle ?? ''"
        >
          <a appButton variant="outline" routerLink="/doctors">
            Find a doctor
            <app-icon class="btn__arrow" name="arrow-right" size="18" />
          </a>
        </app-section-header>

        <div class="cluster doctor-filters" role="group" aria-label="Filter doctors by speciality">
          <button
            type="button"
            class="chip"
            [attr.aria-pressed]="!selected()"
            (click)="selected.set('')"
          >
            All
          </button>
          @for (speciality of filterOptions(); track speciality.slug) {
            <button
              type="button"
              class="chip"
              [attr.aria-pressed]="selected() === speciality.slug"
              (click)="selected.set(speciality.slug)"
            >
              {{ speciality.name }}
            </button>
          }
        </div>

        <app-carousel label="Doctors" slideWidth="clamp(260px, 30%, 310px)">
          @for (doctor of visible(); track doctor.slug) {
            <app-doctor-card [doctor]="doctor" />
          }
        </app-carousel>
      </div>
    </section>
  `,
  styles: `
    .doctor-filters {
      margin-bottom: var(--space-6);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DoctorsSectionComponent {
  readonly section = input.required<HomeSection>();
  readonly doctors = input.required<DoctorView[]>();
  /** Specialities offered as quick filters. */
  readonly specialities = input.required<Speciality[]>();

  protected readonly selected = signal('');

  /** Only offer specialities that have at least one doctor. */
  protected readonly filterOptions = computed(() =>
    this.specialities()
      .filter((s) => this.doctors().some((d) => d.specialities.includes(s.slug)))
      .slice(0, 6),
  );

  protected readonly visible = computed(() => {
    const slug = this.selected();
    const doctors = slug
      ? this.doctors().filter((d) => d.specialities.includes(slug))
      : this.doctors();
    return doctors.slice(0, 10);
  });
}
