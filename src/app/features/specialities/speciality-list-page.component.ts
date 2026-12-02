import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ContentRepository } from '@core/content/content.repository';
import { SpecialityCategory } from '@core/models/content.models';
import { SeoService } from '@core/seo/seo.service';
import { SpecialityCardComponent } from '@shared/cards/speciality-card/speciality-card.component';
import { RevealDirective } from '@shared/directives/reveal.directive';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { PageHeroComponent } from '@shared/ui/page-hero/page-hero.component';
import { matchSpecialities } from '@shared/utils/symptoms';

const CATEGORIES: { value: SpecialityCategory | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'medical', label: 'Medical' },
  { value: 'surgical', label: 'Surgical' },
  { value: 'women-children', label: 'Women & children' },
  { value: 'diagnostics', label: 'Diagnostics' },
];

/** All specialities, searchable by name or symptom and filterable by category. */
@Component({
  selector: 'app-speciality-list-page',
  imports: [SpecialityCardComponent, RevealDirective, IconComponent, PageHeroComponent],
  templateUrl: './speciality-list-page.component.html',
  styleUrl: './speciality-list-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpecialityListPageComponent {
  private readonly content = inject(ContentRepository);
  protected readonly categories = CATEGORIES;
  protected readonly specialities = toSignal(this.content.getSpecialities(), { initialValue: [] });
  protected readonly query = signal('');
  protected readonly category = signal<SpecialityCategory | ''>('');

  protected readonly results = computed(() => {
    const q = this.query().trim();
    const inCategory = this.specialities().filter(
      (s) => !this.category() || s.category === this.category(),
    );
    if (!q) return inCategory;
    const byName = inCategory.filter((s) => s.name.toLowerCase().includes(q.toLowerCase()));
    const bySymptom = matchSpecialities(q, inCategory).filter((s) => !byName.includes(s));
    return [...byName, ...bySymptom];
  });

  constructor() {
    inject(SeoService).update({
      title: 'Specialities',
      description:
        'Explore our medical and surgical specialities, from cardiology and neurology to mother-and-child care and diagnostics.',
      breadcrumbs: [
        { label: 'Home', path: '/' },
        { label: 'Specialities', path: '/specialities' },
      ],
    });
  }

  protected onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }
}
