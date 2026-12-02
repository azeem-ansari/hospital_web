import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  provideEnvironmentInitializer,
} from '@angular/core';
import { NavigationService } from '@core/layout/navigation.service';
import { ContentRepository } from './content.repository';
import { JsonContentRepository } from './json-content.repository';

/**
 * Chooses where content comes from. Swap JsonContentRepository for another
 * implementation here (e.g. a CMS or API repository) to change the source site-wide.
 */
export function provideContent(): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: ContentRepository, useClass: JsonContentRepository },
    // Fill the content-driven menus (Specialities, Hospitals) once the data is available.
    provideEnvironmentInitializer(() => {
      const content = inject(ContentRepository);
      const navigation = inject(NavigationService);
      content.getSpecialities().subscribe((items) =>
        navigation.setSourceLinks(
          'specialities',
          items.map((s) => ({
            label: s.name,
            path: `/specialities/${s.slug}`,
            icon: s.icon,
            description: s.summary,
          })),
        ),
      );
      content.getBranches().subscribe((items) =>
        navigation.setSourceLinks(
          'branches',
          items.map((b) => ({
            label: b.name,
            path: `/branches/${b.slug}`,
            icon: b.type === 'hospital' ? 'hospital' : 'building',
            description: b.city,
          })),
        ),
      );
    }),
  ]);
}
