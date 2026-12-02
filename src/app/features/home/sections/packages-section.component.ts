import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HealthPackage, HomeSection } from '@core/models/content.models';
import { PackageCardComponent } from '@shared/cards/package-card/package-card.component';
import { ButtonDirective } from '@shared/directives/button.directive';
import { RevealDirective } from '@shared/directives/reveal.directive';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { SectionHeaderComponent } from '@shared/ui/section-header/section-header.component';

/** Three featured health check-up packages. */
@Component({
  selector: 'app-packages-section',
  imports: [
    RouterLink,
    PackageCardComponent,
    ButtonDirective,
    RevealDirective,
    IconComponent,
    SectionHeaderComponent,
  ],
  template: `
    @let s = section();
    <section class="section section--muted" aria-labelledby="packages-title">
      <div class="container">
        <app-section-header
          titleId="packages-title"
          [eyebrow]="s.eyebrow ?? ''"
          [title]="s.title ?? ''"
          [subtitle]="s.subtitle ?? ''"
        >
          <a appButton variant="outline" routerLink="/packages">
            All packages
            <app-icon class="btn__arrow" name="arrow-right" size="18" />
          </a>
        </app-section-header>
        <div class="grid grid--3">
          @for (pkg of featured(); track pkg.slug; let i = $index) {
            <app-package-card [pkg]="pkg" appReveal [revealDelay]="i * 90" />
          }
        </div>
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PackagesSectionComponent {
  readonly section = input.required<HomeSection>();
  readonly packages = input.required<HealthPackage[]>();

  protected readonly featured = computed(() => {
    const featured = this.packages().filter((p) => p.featured);
    return (featured.length ? featured : this.packages()).slice(0, 3);
  });
}
