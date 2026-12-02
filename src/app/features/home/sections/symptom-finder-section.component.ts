import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DoctorView } from '@core/content/directory.service';
import { HomeSection, Speciality } from '@core/models/content.models';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { SectionHeaderComponent } from '@shared/ui/section-header/section-header.component';
import { commonSymptoms, matchSpecialities } from '@shared/utils/symptoms';
import { initialsOf } from '@shared/utils/text';

/**
 * "Find care by symptom": type or tap a symptom to see which specialities
 * and doctors can help. Matching rules live in shared/utils/symptoms.ts.
 */
@Component({
  selector: 'app-symptom-finder-section',
  imports: [RouterLink, IconComponent, SectionHeaderComponent],
  templateUrl: './symptom-finder-section.component.html',
  styleUrl: './symptom-finder-section.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SymptomFinderSectionComponent {
  readonly section = input.required<HomeSection>();
  readonly specialities = input.required<Speciality[]>();
  readonly doctors = input.required<DoctorView[]>();

  protected readonly query = signal('');
  protected readonly suggestions = computed(() => commonSymptoms(this.specialities(), 10));
  protected readonly matches = computed(() =>
    matchSpecialities(this.query(), this.specialities()).slice(0, 4),
  );
  protected readonly matchedDoctors = computed(() => {
    const slugs = new Set(this.matches().map((s) => s.slug));
    return this.doctors()
      .filter((d) => d.specialities.some((slug) => slugs.has(slug)))
      .slice(0, 3);
  });
  protected readonly initials = initialsOf;

  protected onInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected pick(symptom: string): void {
    this.query.set(this.query() === symptom ? '' : symptom);
  }
}
