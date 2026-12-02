import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HealthPackage, PackageAudience } from '@core/models/content.models';
import { ButtonDirective } from '@shared/directives/button.directive';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { savingsPercent } from '@shared/utils/text';

const AUDIENCE_LABELS: Record<PackageAudience, string> = {
  men: 'For men',
  women: 'For women',
  seniors: 'For seniors',
  children: 'For children',
  everyone: 'For everyone',
};

/** Health package card with price, savings and the main test groups. */
@Component({
  selector: 'app-package-card',
  imports: [CurrencyPipe, DatePipe, RouterLink, ButtonDirective, IconComponent],
  templateUrl: './package-card.component.html',
  styleUrl: './package-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.is-popular]': 'pkg().popular' },
})
export class PackageCardComponent {
  readonly pkg = input.required<HealthPackage>();
  /** How many test groups to list before "+ N more". */
  readonly visibleGroups = input(4);

  protected readonly audience = computed(() => AUDIENCE_LABELS[this.pkg().audience]);
  protected readonly savings = computed(() => savingsPercent(this.pkg().mrp, this.pkg().price));
  protected readonly testCount = computed(() =>
    this.pkg().testGroups.reduce((sum, group) => sum + group.tests.length, 0),
  );
  protected readonly groups = computed(() => this.pkg().testGroups.slice(0, this.visibleGroups()));
  protected readonly moreGroups = computed(
    () => this.pkg().testGroups.length - this.groups().length,
  );
}
