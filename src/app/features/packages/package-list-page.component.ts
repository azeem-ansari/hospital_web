import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ContentRepository } from '@core/content/content.repository';
import { HealthPackage, PackageAudience } from '@core/models/content.models';
import { SeoService } from '@core/seo/seo.service';
import { PackageCardComponent } from '@shared/cards/package-card/package-card.component';
import { ButtonDirective } from '@shared/directives/button.directive';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { PageHeroComponent } from '@shared/ui/page-hero/page-hero.component';

const MAX_COMPARE = 3;

const AUDIENCES: { value: PackageAudience | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'everyone', label: 'Everyone' },
  { value: 'men', label: 'Men' },
  { value: 'women', label: 'Women' },
  { value: 'seniors', label: 'Seniors' },
  { value: 'children', label: 'Children' },
];

/** Health check-up packages with filters and a side-by-side comparison. */
@Component({
  selector: 'app-package-list-page',
  imports: [
    CurrencyPipe,
    RouterLink,
    PackageCardComponent,
    ButtonDirective,
    IconComponent,
    PageHeroComponent,
  ],
  templateUrl: './package-list-page.component.html',
  styleUrl: './package-list-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PackageListPageComponent {
  private readonly content = inject(ContentRepository);
  protected readonly maxCompare = MAX_COMPARE;
  private readonly packages = toSignal(this.content.getPackages(), {
    initialValue: [] as HealthPackage[],
  });
  protected readonly branches = toSignal(this.content.getBranches(), { initialValue: [] });

  protected readonly audience = signal<PackageAudience | ''>('');
  protected readonly branch = signal('');
  protected readonly sortByPrice = signal(false);
  protected readonly compareSlugs = signal<string[]>([]);

  /** Only show audiences that have at least one package. */
  protected readonly audiences = computed(() =>
    AUDIENCES.filter((a) => !a.value || this.packages().some((p) => p.audience === a.value)),
  );

  protected readonly visible = computed(() => {
    const list = this.packages().filter(
      (p) =>
        (!this.audience() || p.audience === this.audience()) &&
        (!this.branch() || !p.branches.length || p.branches.includes(this.branch())),
    );
    return this.sortByPrice() ? [...list].sort((a, b) => a.price - b.price) : list;
  });

  protected readonly compared = computed(() =>
    this.compareSlugs().flatMap((slug) => this.packages().find((p) => p.slug === slug) ?? []),
  );

  /** Every test group across the compared packages, for the comparison table rows. */
  protected readonly compareRows = computed(() => {
    const names = [...new Set(this.compared().flatMap((p) => p.testGroups.map((g) => g.name)))];
    return names.map((name) => ({
      name,
      cells: this.compared().map((p) => p.testGroups.find((g) => g.name === name)?.tests ?? []),
    }));
  });

  constructor() {
    inject(SeoService).update({
      title: 'Health check-up packages',
      description:
        'Preventive health check-up packages for men, women, seniors and people with diabetes or heart risk, with same-day reports.',
      breadcrumbs: [
        { label: 'Home', path: '/' },
        { label: 'Health packages', path: '/packages' },
      ],
    });
  }

  protected isCompared(slug: string): boolean {
    return this.compareSlugs().includes(slug);
  }

  protected toggleCompare(slug: string): void {
    this.compareSlugs.update((slugs) =>
      slugs.includes(slug)
        ? slugs.filter((s) => s !== slug)
        : slugs.length < MAX_COMPARE
          ? [...slugs, slug]
          : slugs,
    );
  }

  protected selectValue(event: Event): string {
    return (event.target as HTMLSelectElement).value;
  }
}
