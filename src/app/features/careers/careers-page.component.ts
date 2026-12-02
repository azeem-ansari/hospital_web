import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ContentRepository } from '@core/content/content.repository';
import { FormGateway, SubmitResult } from '@core/forms/form-gateway';
import { FormGuard } from '@core/forms/form-guard';
import { SeoService } from '@core/seo/seo.service';
import { ButtonDirective } from '@shared/directives/button.directive';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { PageHeroComponent } from '@shared/ui/page-hero/page-hero.component';
import { SectionHeaderComponent } from '@shared/ui/section-header/section-header.component';
import { INDIAN_MOBILE } from '@shared/utils/validators';

/** Careers: why work here, open roles and a simple application form. */
@Component({
  selector: 'app-careers-page',
  imports: [
    DatePipe,
    ReactiveFormsModule,
    RouterLink,
    ButtonDirective,
    IconComponent,
    PageHeroComponent,
    SectionHeaderComponent,
  ],
  templateUrl: './careers-page.component.html',
  styleUrl: './careers-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CareersPageComponent {
  private readonly content = inject(ContentRepository);
  private readonly gateway = inject(FormGateway);
  protected readonly careers = toSignal(this.content.getCareers());
  private readonly branches = toSignal(this.content.getBranches(), { initialValue: [] });

  protected readonly department = signal('');
  protected readonly departments = computed(() => [
    ...new Set((this.careers()?.openings ?? []).map((o) => o.department)),
  ]);
  protected readonly openings = computed(() =>
    (this.careers()?.openings ?? []).filter(
      (o) => !this.department() || o.department === this.department(),
    ),
  );
  protected readonly branchName = (slug: string) => {
    const branch = this.branches().find((b) => b.slug === slug);
    return branch ? `${branch.name}, ${branch.city}` : slug;
  };

  private readonly guard = new FormGuard();
  protected readonly form = inject(NonNullableFormBuilder).group({
    role: ['', Validators.required],
    name: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.pattern(INDIAN_MOBILE)]],
    email: ['', [Validators.required, Validators.email]],
    experience: [''],
    cvLink: ['', Validators.pattern(/^https?:\/\/\S+$/)],
    message: ['', Validators.maxLength(800)],
    website: [''],
  });
  protected readonly submitting = signal(false);
  protected readonly result = signal<SubmitResult | null>(null);
  protected readonly error = signal('');

  constructor() {
    inject(SeoService).update({
      title: 'Careers',
      description:
        'Join our team of doctors, nurses and healthcare professionals. See open roles and apply online.',
      breadcrumbs: [
        { label: 'Home', path: '/' },
        { label: 'Careers', path: '/careers' },
      ],
    });
  }

  protected applyFor(title: string): void {
    this.form.controls.role.setValue(title);
    document.getElementById('apply')?.scrollIntoView({ behavior: 'smooth' });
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
    this.submitting.set(true);
    this.error.set('');
    try {
      this.result.set(
        await this.gateway.submit({
          kind: 'career',
          subject: `Job application — ${v.role}`,
          fields: {
            Role: v.role,
            Name: v.name,
            Mobile: v.phone,
            Email: v.email,
            Experience: v.experience,
            'CV link': v.cvLink,
            Message: v.message,
          },
        }),
      );
    } catch {
      this.error.set('Your application could not be sent. Please try again in a moment.');
    } finally {
      this.submitting.set(false);
    }
  }
}
