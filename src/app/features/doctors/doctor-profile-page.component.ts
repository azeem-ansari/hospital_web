import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { SiteConfigService } from '@core/config/site-config.service';
import { DirectoryService } from '@core/content/directory.service';
import { SeoService } from '@core/seo/seo.service';
import { DoctorCardComponent } from '@shared/cards/doctor-card/doctor-card.component';
import { ButtonDirective } from '@shared/directives/button.directive';
import { TelHrefPipe } from '@shared/pipes/contact-links.pipe';
import { EmptyStateComponent } from '@shared/ui/empty-state/empty-state.component';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { MediaComponent } from '@shared/ui/media/media.component';
import { directionsUrl, initialsOf } from '@shared/utils/text';
import { formatDays, formatTime } from '@shared/utils/time';

/** Doctor profile: qualifications, expertise, OPD timings per hospital and booking. */
@Component({
  selector: 'app-doctor-profile-page',
  imports: [
    RouterLink,
    DoctorCardComponent,
    ButtonDirective,
    TelHrefPipe,
    EmptyStateComponent,
    IconComponent,
    MediaComponent,
  ],
  templateUrl: './doctor-profile-page.component.html',
  styleUrl: './doctor-profile-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DoctorProfilePageComponent {
  /** Route parameter :slug. */
  readonly slug = input.required<string>();

  private readonly directory = inject(DirectoryService);
  private readonly seo = inject(SeoService);
  protected readonly contact = inject(SiteConfigService).contact;

  protected readonly doctorResource = rxResource({
    params: () => this.slug(),
    stream: ({ params }) => this.directory.doctor(params),
  });
  protected readonly doctor = computed(() => this.doctorResource.value());
  private readonly allDoctors = toSignal(this.directory.doctors$, { initialValue: [] });

  protected readonly initials = computed(() => initialsOf(this.doctor()?.name ?? ''));

  /** OPD timings with the branch details joined in. */
  protected readonly timings = computed(() => {
    const doctor = this.doctor();
    if (!doctor) return [];
    return doctor.schedule.map((slot) => ({
      branch: doctor.branchList.find((b) => b.slug === slot.branch),
      days: formatDays(slot.days),
      hours: `${formatTime(slot.start)} – ${formatTime(slot.end)}`,
    }));
  });

  protected readonly related = computed(() => {
    const doctor = this.doctor();
    if (!doctor) return [];
    return this.allDoctors()
      .filter((d) => d.slug !== doctor.slug && d.specialities.includes(doctor.specialities[0]))
      .slice(0, 3);
  });

  protected readonly directions = (lat: number, lng: number) => directionsUrl(lat, lng);

  constructor() {
    effect(() => {
      if (this.doctorResource.isLoading()) return;
      const doctor = this.doctor();
      if (!doctor) {
        this.seo.update({ title: 'Doctor not found', noIndex: true });
        return;
      }
      const speciality = doctor.specialityList[0]?.name ?? '';
      this.seo.update({
        title: `${doctor.name}, ${speciality}`,
        description: `${doctor.name} — ${doctor.designation}. ${doctor.experienceYears}+ years of experience. View OPD timings and book an appointment.`,
        breadcrumbs: [
          { label: 'Home', path: '/' },
          { label: 'Doctors', path: '/doctors' },
          { label: doctor.name, path: `/doctors/${doctor.slug}` },
        ],
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Physician',
          name: doctor.name,
          description: doctor.bio[0],
          medicalSpecialty: doctor.specialityList.map((s) => s.name),
          knowsLanguage: doctor.languages,
          url: this.seo.absolute(`/doctors/${doctor.slug}`),
          address: doctor.branchList.map((b) => ({
            '@type': 'PostalAddress',
            streetAddress: b.address,
            addressLocality: b.city,
            addressCountry: 'IN',
          })),
        },
      });
    });
  }
}
