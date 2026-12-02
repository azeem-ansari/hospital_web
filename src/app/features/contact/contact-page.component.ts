import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SiteConfigService } from '@core/config/site-config.service';
import { ContentRepository } from '@core/content/content.repository';
import { FormGateway, SubmitResult } from '@core/forms/form-gateway';
import { FormGuard } from '@core/forms/form-guard';
import { SeoService } from '@core/seo/seo.service';
import { ButtonDirective } from '@shared/directives/button.directive';
import { TelHrefPipe, WhatsappHrefPipe } from '@shared/pipes/contact-links.pipe';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { MapComponent, MapMarker } from '@shared/ui/map/map.component';
import { PageHeroComponent } from '@shared/ui/page-hero/page-hero.component';
import { INDIAN_MOBILE } from '@shared/utils/validators';

const ENQUIRY_TYPES = [
  'General enquiry',
  'Appointment help',
  'Feedback or complaint',
  'Insurance and billing',
  'Partnerships',
  'Other',
];

/** Contact: emergency numbers, enquiry form, every location's contacts and a map. */
@Component({
  selector: 'app-contact-page',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    ButtonDirective,
    TelHrefPipe,
    WhatsappHrefPipe,
    IconComponent,
    MapComponent,
    PageHeroComponent,
  ],
  templateUrl: './contact-page.component.html',
  styleUrl: './contact-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactPageComponent {
  private readonly gateway = inject(FormGateway);
  private readonly siteConfig = inject(SiteConfigService);
  protected readonly contact = this.siteConfig.contact;
  protected readonly features = this.siteConfig.features;
  protected readonly enquiryTypes = ENQUIRY_TYPES;
  protected readonly branches = toSignal(inject(ContentRepository).getBranches(), {
    initialValue: [],
  });
  protected readonly markers = computed<MapMarker[]>(() =>
    this.branches().map((b) => ({
      lat: b.coordinates.lat,
      lng: b.coordinates.lng,
      title: b.name,
      subtitle: b.phone,
      link: `/branches/${b.slug}`,
    })),
  );

  private readonly guard = new FormGuard();
  protected readonly form = inject(NonNullableFormBuilder).group({
    type: [ENQUIRY_TYPES[0], Validators.required],
    name: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.pattern(INDIAN_MOBILE)]],
    email: ['', Validators.email],
    branch: [''],
    message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(1000)]],
    consent: [false, Validators.requiredTrue],
    website: [''],
  });
  protected readonly submitting = signal(false);
  protected readonly result = signal<SubmitResult | null>(null);
  protected readonly error = signal('');

  constructor() {
    inject(SeoService).update({
      title: 'Contact us',
      description:
        'Phone numbers, emergency contacts, addresses and an enquiry form for all our hospitals and clinics.',
      breadcrumbs: [
        { label: 'Home', path: '/' },
        { label: 'Contact us', path: '/contact' },
      ],
    });
  }

  protected showError(control: keyof typeof this.form.controls): boolean {
    const field = this.form.controls[control];
    return field.invalid && field.touched;
  }

  protected async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    if (this.guard.isLikelyBot(v.website)) return;
    const branch = this.branches().find((b) => b.slug === v.branch);
    this.submitting.set(true);
    this.error.set('');
    try {
      this.result.set(
        await this.gateway.submit({
          kind: 'enquiry',
          subject: `Website enquiry — ${v.type}`,
          fields: {
            Type: v.type,
            Name: v.name,
            Mobile: v.phone,
            Email: v.email,
            Location: branch ? `${branch.name}, ${branch.city}` : '',
            Message: v.message,
          },
        }),
      );
    } catch {
      this.error.set('Your message could not be sent. Please try again or call us.');
    } finally {
      this.submitting.set(false);
    }
  }
}
