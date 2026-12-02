import { Injectable, inject } from '@angular/core';
import { Observable, combineLatest, map, of, shareReplay } from 'rxjs';
import { SiteConfigService } from '@core/config/site-config.service';
import { ContentRepository } from '@core/content/content.repository';
import { SearchEntry } from './search-index';

/** Builds one search index from all content, the first time search is opened. */
@Injectable({ providedIn: 'root' })
export class SearchService {
  private readonly content = inject(ContentRepository);
  private readonly features = inject(SiteConfigService).features;

  readonly entries$: Observable<SearchEntry[]> = combineLatest([
    this.content.getDoctors(),
    this.content.getSpecialities(),
    this.content.getBranches(),
    this.content.getPackages(),
    this.features().blog ? this.content.getArticles() : of([]),
  ]).pipe(
    map(([doctors, specialities, branches, packages, articles]) => {
      const specialityName = new Map(specialities.map((s) => [s.slug, s.name]));
      const pages: SearchEntry[] = [
        {
          kind: 'Page',
          title: 'Book an appointment',
          subtitle: 'Choose a doctor, date and time',
          path: '/appointment',
          icon: 'calendar-check',
          keywords: 'booking opd consultation',
        },
        {
          kind: 'Page',
          title: 'Find a doctor',
          subtitle: 'Doctor directory',
          path: '/doctors',
          icon: 'user-round-search',
          keywords: 'specialist consultant',
        },
        {
          kind: 'Page',
          title: 'Contact us',
          subtitle: 'Phone numbers and enquiry form',
          path: '/contact',
          icon: 'phone',
          keywords: 'emergency ambulance address email',
        },
        {
          kind: 'Page',
          title: 'About us',
          subtitle: 'Our story and leadership',
          path: '/about',
          icon: 'info',
          keywords: 'history mission values',
        },
        ...(this.features().careers
          ? [
              {
                kind: 'Page' as const,
                title: 'Careers',
                subtitle: 'Jobs and applications',
                path: '/careers',
                icon: 'briefcase',
                keywords: 'jobs vacancy nurse',
              },
            ]
          : []),
      ];
      return [
        ...specialities.map<SearchEntry>((s) => ({
          kind: 'Speciality',
          title: s.name,
          subtitle: s.summary,
          path: `/specialities/${s.slug}`,
          icon: s.icon,
          keywords: [...s.symptoms, ...s.conditions, ...s.procedures].join(' '),
        })),
        ...doctors.map<SearchEntry>((d) => ({
          kind: 'Doctor',
          title: d.name,
          subtitle: `${specialityName.get(d.specialities[0]) ?? ''} · ${d.designation}`,
          path: `/doctors/${d.slug}`,
          icon: 'stethoscope',
          keywords: [
            ...d.expertise,
            ...d.specialities.map((s) => specialityName.get(s) ?? ''),
          ].join(' '),
        })),
        ...branches.map<SearchEntry>((b) => ({
          kind: 'Location',
          title: b.name,
          subtitle: b.address,
          path: `/branches/${b.slug}`,
          icon: b.type === 'hospital' ? 'hospital' : 'building',
          keywords: `${b.city} ${b.facilities.join(' ')}`,
        })),
        ...packages.map<SearchEntry>((p) => ({
          kind: 'Package',
          title: p.name,
          subtitle: p.summary,
          path: `/packages#${p.slug}`,
          icon: 'shield-check',
          keywords: p.testGroups.flatMap((g) => [g.name, ...g.tests]).join(' '),
        })),
        ...articles.map<SearchEntry>((a) => ({
          kind: 'Article',
          title: a.title,
          subtitle: a.excerpt,
          path: `/blog/${a.slug}`,
          icon: 'book-open',
          keywords: a.tags.join(' '),
        })),
        ...pages,
      ];
    }),
    shareReplay(1),
  );
}
