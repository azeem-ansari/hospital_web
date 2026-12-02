import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { ContentRepository } from '@core/content/content.repository';
import { DirectoryService } from '@core/content/directory.service';
import { Gender, Weekday } from '@core/models/content.models';
import { SeoService } from '@core/seo/seo.service';
import { DoctorCardComponent } from '@shared/cards/doctor-card/doctor-card.component';
import { ButtonDirective } from '@shared/directives/button.directive';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { PageHeroComponent } from '@shared/ui/page-hero/page-hero.component';
import {
  DoctorFilters,
  DoctorSort,
  WEEKDAYS,
  activeFilterCount,
  filterDoctors,
  languagesOf,
} from './doctor-filters';

const PAGE_SIZE = 12;
const SORTS: DoctorSort[] = ['recommended', 'experience', 'name'];

/**
 * Doctor directory with instant search and filters.
 * Every filter lives in the URL (?speciality=cardiology&day=sat …), so results can
 * be bookmarked and shared, and the browser back button works as expected.
 */
@Component({
  selector: 'app-doctor-list-page',
  imports: [DoctorCardComponent, ButtonDirective, IconComponent, PageHeroComponent],
  templateUrl: './doctor-list-page.component.html',
  styleUrl: './doctor-list-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DoctorListPageComponent {
  // Query parameters, bound by the router (undefined when absent).
  readonly q = input<string>();
  readonly speciality = input<string>();
  readonly branch = input<string>();
  readonly gender = input<string>();
  readonly language = input<string>();
  readonly day = input<string>();
  readonly sort = input<string>();

  private readonly router = inject(Router);
  private readonly content = inject(ContentRepository);
  private readonly directory = inject(DirectoryService);

  protected readonly weekdays = WEEKDAYS;
  protected readonly doctors = toSignal(this.directory.doctors$, { initialValue: [] });
  protected readonly specialities = toSignal(this.content.getSpecialities(), { initialValue: [] });
  protected readonly branches = toSignal(this.content.getBranches(), { initialValue: [] });
  protected readonly languages = computed(() => languagesOf(this.doctors()));

  protected readonly filters = computed<DoctorFilters>(() => ({
    q: this.q() ?? '',
    speciality: this.speciality() ?? '',
    branch: this.branch() ?? '',
    gender: (['female', 'male'].includes(this.gender() ?? '') ? this.gender() : '') as Gender | '',
    language: this.language() ?? '',
    day: (WEEKDAYS.some((d) => d.value === this.day()) ? this.day() : '') as Weekday | '',
    sort: (SORTS.includes(this.sort() as DoctorSort) ? this.sort() : 'recommended') as DoctorSort,
  }));
  protected readonly activeCount = computed(() => activeFilterCount(this.filters()));
  protected readonly results = computed(() => filterDoctors(this.doctors(), this.filters()));

  /** How many results are shown; resets whenever the filters change. */
  protected readonly shown = linkedSignal({ source: this.filters, computation: () => PAGE_SIZE });
  protected readonly visible = computed(() => this.results().slice(0, this.shown()));
  protected readonly filtersOpen = signal(false);

  protected readonly activeChips = computed(() => {
    const f = this.filters();
    const name = <T extends { slug: string; name: string }>(list: T[], slug: string) =>
      list.find((item) => item.slug === slug)?.name ?? slug;
    return [
      f.speciality && { key: 'speciality', label: name(this.specialities(), f.speciality) },
      f.branch && { key: 'branch', label: name(this.branches(), f.branch) },
      f.gender && {
        key: 'gender',
        label: f.gender === 'female' ? 'Female doctors' : 'Male doctors',
      },
      f.language && { key: 'language', label: `Speaks ${f.language}` },
      f.day && { key: 'day', label: `Available ${WEEKDAYS.find((d) => d.value === f.day)?.label}` },
    ].filter(Boolean) as { key: keyof DoctorFilters; label: string }[];
  });

  private searchTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(SeoService).update({
      title: 'Find a doctor',
      description:
        'Search our specialist doctors by name, speciality, hospital, language and OPD day, and book an appointment online.',
      breadcrumbs: [
        { label: 'Home', path: '/' },
        { label: 'Doctors', path: '/doctors' },
      ],
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(this.searchTimer));
  }

  protected update(changes: Partial<Record<keyof DoctorFilters, string>>): void {
    const queryParams = Object.fromEntries(
      Object.entries(changes).map(([key, value]) => [key, value || null]),
    );
    void this.router.navigate([], { queryParams, queryParamsHandling: 'merge', replaceUrl: true });
  }

  protected onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.update({ q: value.trim() }), 250);
  }

  protected selectValue(event: Event): string {
    return (event.target as HTMLSelectElement).value;
  }

  protected toggle(key: 'gender' | 'day', value: string): void {
    this.update({ [key]: this.filters()[key] === value ? '' : value });
  }

  protected removeFilter(key: keyof DoctorFilters): void {
    this.update({ [key]: '' });
  }

  protected clearAll(): void {
    void this.router.navigate([], { queryParams: {}, replaceUrl: true });
  }

  protected showMore(): void {
    this.shown.update((count) => count + PAGE_SIZE);
  }
}
