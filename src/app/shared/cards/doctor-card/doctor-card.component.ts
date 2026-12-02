import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DoctorView } from '@core/content/directory.service';
import { ButtonDirective } from '@shared/directives/button.directive';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { MediaComponent } from '@shared/ui/media/media.component';
import { initialsOf } from '@shared/utils/text';

/** Doctor summary card used in carousels, listings and speciality pages. */
@Component({
  selector: 'app-doctor-card',
  imports: [RouterLink, ButtonDirective, IconComponent, MediaComponent],
  templateUrl: './doctor-card.component.html',
  styleUrl: './doctor-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DoctorCardComponent {
  readonly doctor = input.required<DoctorView>();
  /** Heading level inside the page outline (h3 by default). */
  readonly headingLevel = input<2 | 3>(3);

  protected readonly initials = computed(() => initialsOf(this.doctor().name));
  protected readonly speciality = computed(() => this.doctor().specialityList[0]?.name ?? '');
  protected readonly profileLink = computed(() => ['/doctors', this.doctor().slug]);
}
