import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { SiteConfigService } from '@core/config/site-config.service';
import { ContentRepository } from '@core/content/content.repository';
import { DirectoryService } from '@core/content/directory.service';
import { SeoService } from '@core/seo/seo.service';
import { BranchCardComponent } from '@shared/cards/branch-card/branch-card.component';
import { DoctorCardComponent } from '@shared/cards/doctor-card/doctor-card.component';
import { SpecialityCardComponent } from '@shared/cards/speciality-card/speciality-card.component';
import { ButtonDirective } from '@shared/directives/button.directive';
import { TelHrefPipe } from '@shared/pipes/contact-links.pipe';
import { AccordionComponent } from '@shared/ui/accordion/accordion.component';
import { EmptyStateComponent } from '@shared/ui/empty-state/empty-state.component';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { MediaComponent } from '@shared/ui/media/media.component';

/** One speciality: overview, conditions, treatments, doctors, locations and FAQs. */
@Component({
  selector: 'app-speciality-detail-page',
  imports: [
    RouterLink,
    BranchCardComponent,
    DoctorCardComponent,
    SpecialityCardComponent,
    ButtonDirective,
    TelHrefPipe,
    AccordionComponent,
    EmptyStateComponent,
    IconComponent,
    MediaComponent,
  ],
  templateUrl: './speciality-detail-page.component.html',
  styleUrl: './speciality-detail-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpecialityDetailPageComponent {
  /** Route parameter :slug. */
  readonly slug = input.required<string>();

  private readonly content = inject(ContentRepository);
  private readonly directory = inject(DirectoryService);
  private readonly seo = inject(SeoService);
  protected readonly contact = inject(SiteConfigService).contact;

  protected readonly specialityResource = rxResource({
    params: () => this.slug(),
    stream: ({ params }) => this.content.getSpeciality(params),
  });
  protected readonly speciality = computed(() => this.specialityResource.value());

  private readonly doctorsResource = rxResource({
    params: () => this.slug(),
    stream: ({ params }) => this.directory.doctorsForSpeciality(params),
  });
  protected readonly doctors = computed(() => this.doctorsResource.value() ?? []);

  private readonly allBranches = toSignal(this.content.getBranches(), { initialValue: [] });
  private readonly allSpecialities = toSignal(this.content.getSpecialities(), { initialValue: [] });

  protected readonly branches = computed(() =>
    this.allBranches().filter((b) => b.specialities.includes(this.slug())),
  );
  protected readonly related = computed(() => {
    const current = this.speciality();
    if (!current) return [];
    return this.allSpecialities()
      .filter((s) => s.category === current.category && s.slug !== current.slug)
      .slice(0, 4);
  });
  protected readonly faqItems = computed(() =>
    (this.speciality()?.faqs ?? []).map((f) => ({ title: f.question, body: f.answer })),
  );

  constructor() {
    effect(() => {
      if (this.specialityResource.isLoading()) return;
      const s = this.speciality();
      if (!s) {
        this.seo.update({ title: 'Speciality not found', noIndex: true });
        return;
      }
      this.seo.update({
        title: s.name,
        description: `${s.summary} Treatments, specialist doctors, locations and FAQs.`,
        breadcrumbs: [
          { label: 'Home', path: '/' },
          { label: 'Specialities', path: '/specialities' },
          { label: s.name, path: `/specialities/${s.slug}` },
        ],
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'MedicalWebPage',
            name: s.name,
            description: s.summary,
            about: { '@type': 'MedicalSpecialty', name: s.name },
          },
          ...(s.faqs.length
            ? [
                {
                  '@context': 'https://schema.org',
                  '@type': 'FAQPage',
                  mainEntity: s.faqs.map((f) => ({
                    '@type': 'Question',
                    name: f.question,
                    acceptedAnswer: { '@type': 'Answer', text: f.answer },
                  })),
                },
              ]
            : []),
        ],
      });
    });
  }
}
