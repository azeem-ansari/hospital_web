import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { SiteConfigService } from '@core/config/site-config.service';
import { ContentRepository } from '@core/content/content.repository';
import { DirectoryService } from '@core/content/directory.service';
import { SeoService } from '@core/seo/seo.service';
import { of } from 'rxjs';
import {
  BookingCtaSectionComponent,
  BookingPrefill,
} from './sections/booking-cta-section.component';
import { BranchesSectionComponent } from './sections/branches-section.component';
import { DoctorsSectionComponent } from './sections/doctors-section.component';
import { HeroSectionComponent } from './sections/hero-section.component';
import { PackagesSectionComponent } from './sections/packages-section.component';
import { QuickActionsSectionComponent } from './sections/quick-actions-section.component';
import { SpecialitiesSectionComponent } from './sections/specialities-section.component';
import { StatsSectionComponent } from './sections/stats-section.component';
import { SymptomFinderSectionComponent } from './sections/symptom-finder-section.component';
import { TestimonialsSectionComponent } from './sections/testimonials-section.component';
import { WhyUsSectionComponent } from './sections/why-us-section.component';
import { ArticlesSectionComponent } from './sections/articles-section.component';

/**
 * Homepage. Loads its data once and renders the sections listed in
 * public/content/home.json, in that order; a section with "enabled": false is skipped.
 */
@Component({
  selector: 'app-home-page',
  imports: [
    HeroSectionComponent,
    QuickActionsSectionComponent,
    WhyUsSectionComponent,
    SpecialitiesSectionComponent,
    SymptomFinderSectionComponent,
    StatsSectionComponent,
    DoctorsSectionComponent,
    BranchesSectionComponent,
    PackagesSectionComponent,
    TestimonialsSectionComponent,
    ArticlesSectionComponent,
    BookingCtaSectionComponent,
  ],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePageComponent {
  private readonly content = inject(ContentRepository);
  private readonly directory = inject(DirectoryService);
  private readonly siteConfig = inject(SiteConfigService);
  private readonly router = inject(Router);

  protected readonly contact = this.siteConfig.contact;
  protected readonly brand = this.siteConfig.brand;
  protected readonly home = toSignal(this.content.getHomeContent());
  protected readonly specialities = toSignal(this.content.getSpecialities(), { initialValue: [] });
  protected readonly doctors = toSignal(this.directory.doctors$, { initialValue: [] });
  protected readonly branches = toSignal(this.content.getBranches(), { initialValue: [] });
  protected readonly packages = toSignal(this.content.getPackages(), { initialValue: [] });
  protected readonly testimonials = toSignal(this.content.getTestimonials(), { initialValue: [] });
  protected readonly articles = toSignal(
    this.siteConfig.features().blog ? this.content.getArticles() : of([]),
    { initialValue: [] },
  );

  protected readonly sections = computed(() => {
    const features = this.siteConfig.features();
    return (this.home()?.sections ?? []).filter(
      (section) =>
        section.enabled &&
        (section.id !== 'symptom-finder' || features.symptomFinder) &&
        (section.id !== 'articles' || (features.blog && this.articles().length > 0)),
    );
  });

  constructor() {
    const { brand, contact, seo, social } = this.siteConfig.config();
    const seoService = inject(SeoService);
    seoService.update({
      title: '',
      description: seo.defaultDescription,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'MedicalOrganization',
        name: brand.name,
        legalName: brand.legalName,
        slogan: brand.tagline,
        description: brand.about,
        url: seo.siteUrl,
        logo: seoService.absolute(brand.logo || '/favicon.svg'),
        telephone: contact.appointments,
        email: contact.email,
        address: { '@type': 'PostalAddress', streetAddress: contact.address, addressCountry: 'IN' },
        sameAs: Object.values(social).filter(Boolean),
        contactPoint: [
          { '@type': 'ContactPoint', telephone: contact.emergency, contactType: 'emergency' },
          {
            '@type': 'ContactPoint',
            telephone: contact.appointments,
            contactType: 'customer service',
          },
        ],
      },
    });
  }

  protected readonly featuredSpecialities = computed(() =>
    this.specialities().filter((s) => s.featured),
  );

  protected startBooking(prefill: BookingPrefill): void {
    // Personal details travel in router state, never in the URL.
    void this.router.navigate(['/appointment'], {
      queryParams: prefill.speciality ? { speciality: prefill.speciality } : {},
      state: { prefill },
    });
  }
}
