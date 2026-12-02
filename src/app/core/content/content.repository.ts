import { Observable } from 'rxjs';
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

/**
 * The only way pages get content.
 *
 * Today the JSON implementation reads files from public/content/. To move content
 * to a CMS (Strapi, Directus …) or the OPDFlow API, write another class that extends
 * this one and provide it in core/content/provide-content.ts. No page changes.
 *
 * Lists come back already sorted for display. `get…(slug)` returns undefined when
 * nothing matches, so pages can show their "not found" state.
 */
export abstract class ContentRepository {
  abstract getHomeContent(): Observable<HomeContent>;
  abstract getAboutContent(): Observable<AboutContent>;
  abstract getCareers(): Observable<CareersContent>;

  abstract getSpecialities(): Observable<Speciality[]>;
  abstract getSpeciality(slug: string): Observable<Speciality | undefined>;

  abstract getDoctors(): Observable<Doctor[]>;
  abstract getDoctor(slug: string): Observable<Doctor | undefined>;

  abstract getBranches(): Observable<Branch[]>;
  abstract getBranch(slug: string): Observable<Branch | undefined>;

  abstract getPackages(): Observable<HealthPackage[]>;

  abstract getTestimonials(): Observable<Testimonial[]>;

  /** Newest first. */
  abstract getArticles(): Observable<ArticleMeta[]>;
  abstract getArticle(slug: string): Observable<Article | undefined>;

  abstract getPage(slug: string): Observable<InfoPage | undefined>;
}
