import { CurrencyPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SiteConfigService } from '@core/config/site-config.service';
import { ContentRepository } from '@core/content/content.repository';
import { DirectoryService } from '@core/content/directory.service';
import { FormGateway, SubmitResult } from '@core/forms/form-gateway';
import { FormGuard } from '@core/forms/form-guard';
import { Doctor, Weekday } from '@core/models/content.models';
import { SeoService } from '@core/seo/seo.service';
import { ButtonDirective } from '@shared/directives/button.directive';
import { TelHrefPipe } from '@shared/pipes/contact-links.pipe';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { PageHeroComponent } from '@shared/ui/page-hero/page-hero.component';
import { initialsOf } from '@shared/utils/text';
import { formatTime } from '@shared/utils/time';
import { INDIAN_MOBILE } from '@shared/utils/validators';
import {
  PACKAGE_SESSION,
  availableWeekdays,
  groupSlots,
  slotsFor,
  toIsoDate,
  upcomingDates,
} from './booking-logic';

type StepId = 'where' | 'doctor' | 'when' | 'details';

const STEP_LABELS: Record<StepId, string> = {
  where: 'Location',
  doctor: 'Doctor',
  when: 'Date & time',
  details: 'Your details',
};
const ANY_DOCTOR = 'any';
const DAYS_AHEAD = 14;

/**
 * Appointment booking wizard.
 * Choices that are not personal (hospital, speciality, doctor, date, time, step) live in
 * the URL, so a refresh or the back button keeps them. Personal details stay in memory
 * and are only sent through the configured FormGateway.
 */
@Component({
  selector: 'app-appointment-page',
  imports: [
    CurrencyPipe,
    ReactiveFormsModule,
    RouterLink,
    ButtonDirective,
    TelHrefPipe,
    IconComponent,
    PageHeroComponent,
  ],
  templateUrl: './appointment-page.component.html',
  styleUrl: './appointment-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppointmentPageComponent {
  // ---- URL query parameters ----
  readonly branch = input<string>();
  readonly speciality = input<string>();
  readonly doctor = input<string>();
  readonly package = input<string>();
  readonly date = input<string>();
  readonly time = input<string>();
  readonly step = input<string>();

  private readonly router = inject(Router);
  private readonly content = inject(ContentRepository);
  private readonly gateway = inject(FormGateway);
  protected readonly contact = inject(SiteConfigService).contact;

  // ---- Content ----
  protected readonly branches = toSignal(this.content.getBranches(), { initialValue: [] });
  protected readonly specialities = toSignal(this.content.getSpecialities(), { initialValue: [] });
  protected readonly packages = toSignal(this.content.getPackages(), { initialValue: [] });
  protected readonly doctors = toSignal(inject(DirectoryService).doctors$, { initialValue: [] });

  // ---- Choices (start from the URL, then follow the visitor) ----
  private readonly presetDoctor = computed(() =>
    this.doctors().find((d) => d.slug === this.doctor()),
  );
  protected readonly selectedPackage = computed(() =>
    this.packages().find((p) => p.slug === this.package()),
  );
  protected readonly branchChoice = linkedSignal(
    () => this.branch() || this.presetDoctor()?.branches[0] || '',
  );
  protected readonly specialityChoice = linkedSignal(
    () => this.speciality() || this.presetDoctor()?.specialities[0] || '',
  );
  protected readonly doctorChoice = linkedSignal(() => this.doctor() || '');
  protected readonly dateChoice = linkedSignal(() => this.date() || '');
  protected readonly timeChoice = linkedSignal(() => this.time() || '');

  protected readonly isPackage = computed(() => !!this.selectedPackage());
  protected readonly steps = computed<StepId[]>(() =>
    this.isPackage() ? ['where', 'when', 'details'] : ['where', 'doctor', 'when', 'details'],
  );
  protected readonly stepLabels = STEP_LABELS;

  /** Furthest step the visitor may open, given what is filled in. */
  private readonly reachable = computed(() => {
    const steps = this.steps();
    let index = 0;
    while (index < steps.length - 1 && this.isStepComplete(steps[index])) index++;
    return index;
  });
  /** Step the visitor asked for (from the URL, then from clicks). */
  private readonly requestedStep = linkedSignal(() => Number(this.step()) || 0);
  /** Step actually shown: never beyond what the earlier answers allow. */
  protected readonly stepIndex = computed(() => Math.min(this.requestedStep(), this.reachable()));
  protected readonly currentStep = computed(() => this.steps()[this.stepIndex()]);

  // ---- Step 1: where ----
  protected readonly branchOptions = computed(() => {
    const pkg = this.selectedPackage();
    return this.branches().filter(
      (b) => !pkg || !pkg.branches.length || pkg.branches.includes(b.slug),
    );
  });
  protected readonly specialityOptions = computed(() => {
    const branch = this.branches().find((b) => b.slug === this.branchChoice());
    const withDoctors = new Set(this.doctors().flatMap((d) => d.specialities));
    return this.specialities().filter(
      (s) => withDoctors.has(s.slug) && (!branch || branch.specialities.includes(s.slug)),
    );
  });

  // ---- Step 2: doctor ----
  protected readonly doctorOptions = computed(() =>
    this.doctors().filter(
      (d) =>
        d.specialities.includes(this.specialityChoice()) &&
        d.branches.includes(this.branchChoice()),
    ),
  );

  /** Doctors whose timings decide the available days and times. */
  private readonly scheduleSource = computed<Doctor[]>(() => {
    if (this.isPackage()) {
      return [{ schedule: [{ ...PACKAGE_SESSION, branch: this.branchChoice() }] } as Doctor];
    }
    const chosen = this.doctorOptions().find((d) => d.slug === this.doctorChoice());
    return chosen ? [chosen] : this.doctorOptions();
  });

  // ---- Step 3: when (dates are worked out in the browser, never at build time) ----
  private readonly today = signal<Date | null>(null);
  protected readonly dates = computed(() => {
    const today = this.today();
    if (!today) return [];
    const open = availableWeekdays(this.scheduleSource(), this.branchChoice());
    // A day is bookable only if it still has a free time (today may already be over).
    return upcomingDates(today, DAYS_AHEAD).map((d) => ({
      ...d,
      open: open.has(d.weekday) && this.slotsOn(d.iso, d.weekday).length > 0,
    }));
  });
  protected readonly slotGroups = computed(() => {
    const day = this.dates().find((d) => d.iso === this.dateChoice());
    return day?.open ? groupSlots(this.slotsOn(day.iso, day.weekday)) : [];
  });

  /** Free start times on a date; for today, only times at least an hour from now. */
  private slotsOn(iso: string, weekday: Weekday): string[] {
    const today = this.today();
    let notBefore: string | undefined;
    if (today && iso === toIsoDate(today)) {
      const soonest = new Date(today.getTime() + 60 * 60 * 1000);
      notBefore =
        toIsoDate(soonest) !== iso
          ? '24:00' // less than an hour left today: nothing bookable
          : `${String(soonest.getHours()).padStart(2, '0')}:${String(soonest.getMinutes()).padStart(2, '0')}`;
    }
    return slotsFor(this.scheduleSource(), this.branchChoice(), weekday, 30, notBefore);
  }

  // ---- Step 4: details ----
  private readonly guard = new FormGuard();
  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.pattern(INDIAN_MOBILE)]],
    email: ['', [Validators.email]],
    age: ['', [Validators.pattern(/^\d{1,3}$/)]],
    gender: [''],
    visit: ['new'],
    notes: ['', [Validators.maxLength(500)]],
    consent: [false, [Validators.requiredTrue]],
    website: [''], // honeypot: hidden from people, filled by bots
  });

  // ---- Summary & submission ----
  protected readonly summary = computed(() => {
    const branch = this.branches().find((b) => b.slug === this.branchChoice());
    const speciality = this.specialities().find((s) => s.slug === this.specialityChoice());
    const doctor = this.doctors().find((d) => d.slug === this.doctorChoice());
    const date = this.dates().find((d) => d.iso === this.dateChoice());
    return {
      branch: branch ? `${branch.name}, ${branch.city}` : '',
      speciality: this.isPackage() ? '' : (speciality?.name ?? ''),
      doctor: this.isPackage()
        ? ''
        : this.doctorChoice() === ANY_DOCTOR
          ? 'First available doctor'
          : (doctor?.name ?? ''),
      date: date ? `${date.dayLabel}, ${date.dayNumber} ${date.monthLabel}` : '',
      time: this.timeChoice() ? formatTime(this.timeChoice()) : '',
    };
  });
  protected readonly submitting = signal(false);
  protected readonly result = signal<SubmitResult | null>(null);
  protected readonly error = signal('');
  protected readonly anyDoctor = ANY_DOCTOR;
  protected readonly initials = initialsOf;

  constructor() {
    inject(SeoService).update({
      title: 'Book an appointment',
      description: 'Book a doctor appointment or health check-up online in under a minute.',
      breadcrumbs: [
        { label: 'Home', path: '/' },
        { label: 'Book an appointment', path: '/appointment' },
      ],
    });

    afterNextRender(() => {
      this.today.set(new Date());
      // Details typed in the homepage quick form arrive in router state (never in the URL).
      const prefill = (history.state as { prefill?: { name?: string; phone?: string } })?.prefill;
      if (prefill) this.form.patchValue({ name: prefill.name ?? '', phone: prefill.phone ?? '' });
    });
  }

  // ---- Actions ----
  protected chooseBranch(slug: string): void {
    this.branchChoice.set(slug);
    if (!this.specialityOptions().some((s) => s.slug === this.specialityChoice())) {
      this.specialityChoice.set('');
    }
    this.resetFrom('doctor');
  }

  protected chooseSpeciality(event: Event): void {
    this.specialityChoice.set((event.target as HTMLSelectElement).value);
    this.resetFrom('doctor');
  }

  protected chooseDoctor(slug: string): void {
    this.doctorChoice.set(slug);
    this.resetFrom('when');
  }

  protected chooseDate(iso: string): void {
    this.dateChoice.set(iso);
    this.timeChoice.set('');
  }

  protected goTo(index: number): void {
    if (index < 0 || index > this.reachable()) return;
    this.requestedStep.set(index);
    void this.router.navigate([], {
      replaceUrl: true,
      queryParams: {
        branch: this.branchChoice() || null,
        speciality: this.isPackage() ? null : this.specialityChoice() || null,
        doctor: this.doctorChoice() || null,
        package: this.package() || null,
        date: this.dateChoice() || null,
        time: this.timeChoice() || null,
        step: index || null,
      },
    });
    if (typeof window !== 'undefined') {
      document
        .getElementById('booking-steps')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  protected next(): void {
    if (this.isStepComplete(this.currentStep())) this.goTo(this.stepIndex() + 1);
  }

  protected isStepComplete(step: StepId): boolean {
    switch (step) {
      case 'where':
        return !!this.branchChoice() && (this.isPackage() || !!this.specialityChoice());
      case 'doctor':
        return !!this.doctorChoice();
      case 'when':
        return !!this.dateChoice() && !!this.timeChoice();
      case 'details':
        return this.form.valid;
    }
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
    const value = this.form.getRawValue();
    if (this.guard.isLikelyBot(value.website)) return;

    const summary = this.summary();
    const pkg = this.selectedPackage();
    this.error.set('');
    this.submitting.set(true);
    try {
      const result = await this.gateway.submit({
        kind: 'appointment',
        subject: pkg
          ? `Health check-up booking — ${pkg.name}`
          : `Appointment request — ${summary.speciality}`,
        fields: {
          Patient: value.name,
          Mobile: value.phone,
          Email: value.email,
          Age: value.age,
          Gender: value.gender,
          Visit: value.visit === 'follow-up' ? 'Follow-up' : 'New consultation',
          Hospital: summary.branch,
          Speciality: summary.speciality,
          Doctor: summary.doctor,
          Package: pkg?.name ?? '',
          Date: summary.date,
          Time: summary.time,
          Notes: value.notes,
        },
      });
      this.result.set(result);
    } catch {
      this.error.set('We could not send your request. Please try again, or call us to book.');
    } finally {
      this.submitting.set(false);
    }
  }

  private resetFrom(step: 'doctor' | 'when'): void {
    if (step === 'doctor') this.doctorChoice.set('');
    this.dateChoice.set('');
    this.timeChoice.set('');
  }
}
