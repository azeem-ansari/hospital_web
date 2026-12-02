import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ContentRepository } from '@core/content/content.repository';
import { Branch } from '@core/models/content.models';
import { SeoService } from '@core/seo/seo.service';
import { BranchCardComponent } from '@shared/cards/branch-card/branch-card.component';
import { MapComponent, MapMarker } from '@shared/ui/map/map.component';
import { PageHeroComponent } from '@shared/ui/page-hero/page-hero.component';

/** All hospitals and clinics, filterable by city, with a map. */
@Component({
  selector: 'app-branch-list-page',
  imports: [BranchCardComponent, MapComponent, PageHeroComponent],
  templateUrl: './branch-list-page.component.html',
  styleUrl: './branch-list-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BranchListPageComponent {
  private readonly branches = toSignal(inject(ContentRepository).getBranches(), {
    initialValue: [] as Branch[],
  });
  protected readonly city = signal('');
  protected readonly cities = computed(() => [...new Set(this.branches().map((b) => b.city))]);
  protected readonly visible = computed(() =>
    this.branches().filter((b) => !this.city() || b.city === this.city()),
  );
  protected readonly markers = computed<MapMarker[]>(() =>
    this.visible().map((b) => ({
      lat: b.coordinates.lat,
      lng: b.coordinates.lng,
      title: b.name,
      subtitle: b.city,
      link: `/branches/${b.slug}`,
    })),
  );
  protected readonly lead = computed(() => {
    const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
    const hospitals = this.branches().filter((b) => b.type === 'hospital').length;
    const clinics = this.branches().filter((b) => b.type === 'clinic').length;
    const parts = [hospitals && count(hospitals, 'hospital'), clinics && count(clinics, 'clinic')];
    return (
      `${parts.filter(Boolean).join(' and ')} across ${count(this.cities().length, 'city').replace('citys', 'cities')}, ` +
      'with 24 × 7 emergency care at our main hospitals.'
    );
  });

  constructor() {
    inject(SeoService).update({
      title: 'Our hospitals and clinics',
      description:
        'Find a hospital or clinic near you: addresses, timings, emergency services and directions.',
      breadcrumbs: [
        { label: 'Home', path: '/' },
        { label: 'Our hospitals', path: '/branches' },
      ],
    });
  }
}
