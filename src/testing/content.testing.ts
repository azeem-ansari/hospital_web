import { Injectable, Provider } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { ContentRepository } from '@core/content/content.repository';
import { JsonContentRepository } from '@core/content/json-content.repository';
import about from '../../public/content/about.json';
// Generated from Markdown by `npm run content`, which runs automatically before the tests.
import strokeArticle from '../../public/content/blog/stroke-be-fast.json';
import blogIndex from '../../public/content/blog/index.json';
import branches from '../../public/content/branches.json';
import careers from '../../public/content/careers.json';
import doctors from '../../public/content/doctors.json';
import home from '../../public/content/home.json';
import packages from '../../public/content/packages.json';
import privacyPage from '../../public/content/pages/privacy.json';
import specialities from '../../public/content/specialities.json';
import testimonials from '../../public/content/testimonials.json';

const FILES: Record<string, unknown> = {
  'about.json': about,
  'blog/index.json': blogIndex,
  'blog/stroke-be-fast.json': strokeArticle,
  'branches.json': branches,
  'careers.json': careers,
  'doctors.json': doctors,
  'home.json': home,
  'packages.json': packages,
  'pages/privacy.json': privacyPage,
  'specialities.json': specialities,
  'testimonials.json': testimonials,
};

/**
 * The real JSON repository (same sorting and joining rules), but serving the
 * shipped content files from memory. A file that isn't listed behaves like an
 * HTTP 404, so "not found" pages can be tested too.
 */
@Injectable()
class InMemoryContentRepository extends JsonContentRepository {
  protected override load<T>(file: string): Observable<T> {
    if (!(file in FILES)) return throwError(() => new Error(`404: ${file}`));
    return of(structuredClone(FILES[file]) as T);
  }
}

export function provideTestContent(): Provider[] {
  return [{ provide: ContentRepository, useClass: InMemoryContentRepository }];
}
