import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { DirectoryService } from '@core/content/directory.service';
import { SeoService } from '@core/seo/seo.service';
import { DoctorCardComponent } from '@shared/cards/doctor-card/doctor-card.component';
import { ButtonDirective } from '@shared/directives/button.directive';
import { TelHrefPipe } from '@shared/pipes/contact-links.pipe';
import { EmptyStateComponent } from '@shared/ui/empty-state/empty-state.component';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { MapComponent } from '@shared/ui/map/map.component';
import { MediaComponent } from '@shared/ui/media/media.component';
import { directionsUrl } from '@shared/utils/text';

/** One hospital or clinic: contact details, map, facilities, specialities and doctors. */
@Component({
  selector: 'app-branch-detail-page',
  imports: [
    RouterLink,
    DoctorCardComponent,
    ButtonDirective,
    TelHrefPipe,
    EmptyStateComponent,
    IconComponent,
    MapComponent,
    MediaComponent,
  ],
  templateUrl: './branch-detail-page.component.html',
  styleUrl: './branch-detail-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BranchDetailPageComponent {
  /** Route parameter :slug. */
  readonly slug = input.required<string>();

  private readonly directory = inject(DirectoryService);
  private readonly seo = inject(SeoService);

  protected readonly branchResource = rxResource({
    params: () => this.slug(),
    stream: ({ params }) => this.directory.branch(params),
  });
  protected readonly branch = computed(() => this.branchResource.value());

  private readonly doctorsResource = rxResource({
    params: () => this.slug(),
    stream: ({ params }) => this.directory.doctorsAtBranch(params),
  });
  protected readonly doctors = computed(() => this.doctorsResource.value() ?? []);

  protected readonly markers = computed(() => {
    const b = this.branch();
    return b
      ? [{ lat: b.coordinates.lat, lng: b.coordinates.lng, title: b.name, subtitle: b.address }]
      : [];
  });
  protected readonly directions = computed(() => {
    const b = this.branch();
    return b ? directionsUrl(b.coordinates.lat, b.coordinates.lng) : '';
  });

  constructor() {
    effect(() => {
      if (this.branchResource.isLoading()) return;
      const b = this.branch();
      if (!b) {
        this.seo.update({ title: 'Location not found', noIndex: true });
        return;
      }
      this.seo.update({
        title: `${b.name}, ${b.city}`,
        description: `${b.summary} Address, timings, specialities and doctors at ${b.name}.`,
        breadcrumbs: [
          { label: 'Home', path: '/' },
          { label: 'Our hospitals', path: '/branches' },
          { label: b.name, path: `/branches/${b.slug}` },
        ],
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': b.type === 'hospital' ? 'Hospital' : 'MedicalClinic',
          name: b.name,
          description: b.summary,
          telephone: b.phone,
          email: b.email,
          address: {
            '@type': 'PostalAddress',
            streetAddress: b.address,
            addressLocality: b.city,
            addressCountry: 'IN',
          },
          geo: {
            '@type': 'GeoCoordinates',
            latitude: b.coordinates.lat,
            longitude: b.coordinates.lng,
          },
          medicalSpecialty: b.specialityList.map((s) => s.name),
          url: this.seo.absolute(`/branches/${b.slug}`),
        },
      });
    });
  }
}
