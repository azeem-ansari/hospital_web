import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, shareReplay } from 'rxjs';
import { CONTENT_BASE_URL } from '@core/config/content-base-url.token';
import {
  AboutContent,
  Article,
  ArticleMeta,
  Branch,
  CareersContent,
  Doctor,
  HealthPackage,
  HomeContent,
  InfoPage,
  Speciality,
  Testimonial,
} from '@core/models/content.models';
import { ContentRepository } from './content.repository';

/** Sort by `order` first (missing = last), then by name. */
function byOrderThenName<T extends { order?: number; name: string }>(a: T, b: T): number {
  return (a.order ?? 999) - (b.order ?? 999) || a.name.localeCompare(b.name);
}

/**
 * Reads content from the JSON files in public/content/.
 * Each file is fetched once and shared by every page that needs it.
 * During prerendering the responses are embedded in the HTML, so the browser
 * does not fetch them again on first load.
 */
@Injectable()
export class JsonContentRepository extends ContentRepository {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(CONTENT_BASE_URL);
  private readonly cache = new Map<string, Observable<unknown>>();

  /** Fetches one content file (cached). Tests override this to serve files from memory. */
  protected load<T>(file: string): Observable<T> {
    let request = this.cache.get(file);
    if (!request) {
      request = this.http.get<T>(`${this.baseUrl}/${file}`).pipe(shareReplay(1));
      this.cache.set(file, request);
    }
    return request as Observable<T>;
  }

  getHomeContent(): Observable<HomeContent> {
    return this.load<HomeContent>('home.json');
  }

  getAboutContent(): Observable<AboutContent> {
    return this.load<AboutContent>('about.json');
  }

  getSpecialities(): Observable<Speciality[]> {
    return this.load<Speciality[]>('specialities.json').pipe(
      map((items) => [...items].sort(byOrderThenName)),
    );
  }

  getSpeciality(slug: string): Observable<Speciality | undefined> {
    return this.getSpecialities().pipe(map((items) => items.find((s) => s.slug === slug)));
  }

  getDoctors(): Observable<Doctor[]> {
    return this.load<Doctor[]>('doctors.json').pipe(
      map((items) =>
        [...items].sort(
          (a, b) =>
            Number(!!b.featured) - Number(!!a.featured) ||
            b.experienceYears - a.experienceYears ||
            a.name.localeCompare(b.name),
        ),
      ),
    );
  }

  getDoctor(slug: string): Observable<Doctor | undefined> {
    return this.getDoctors().pipe(map((items) => items.find((d) => d.slug === slug)));
  }

  getBranches(): Observable<Branch[]> {
    return this.load<Branch[]>('branches.json').pipe(
      map((items) => [...items].sort(byOrderThenName)),
    );
  }

  getBranch(slug: string): Observable<Branch | undefined> {
    return this.getBranches().pipe(map((items) => items.find((b) => b.slug === slug)));
  }

  getPackages(): Observable<HealthPackage[]> {
    return this.load<HealthPackage[]>('packages.json').pipe(
      map((items) =>
        [...items].sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || a.price - b.price),
      ),
    );
  }

  getTestimonials(): Observable<Testimonial[]> {
    return this.load<Testimonial[]>('testimonials.json');
  }

  getCareers(): Observable<CareersContent> {
    return this.load<CareersContent>('careers.json');
  }

  getArticles(): Observable<ArticleMeta[]> {
    return this.load<ArticleMeta[]>('blog/index.json').pipe(
      map((items) => [...items].sort((a, b) => b.date.localeCompare(a.date))),
    );
  }

  getArticle(slug: string): Observable<Article | undefined> {
    return this.load<Article>(`blog/${slug}.json`).pipe(catchError(() => of(undefined)));
  }

  getPage(slug: string): Observable<InfoPage | undefined> {
    return this.load<InfoPage>(`pages/${slug}.json`).pipe(catchError(() => of(undefined)));
  }
}
