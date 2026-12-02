import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Highlight, HomeSection } from '@core/models/content.models';
import { ButtonDirective } from '@shared/directives/button.directive';
import { RevealDirective } from '@shared/directives/reveal.directive';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { SectionHeaderComponent } from '@shared/ui/section-header/section-header.component';

/** "Why choose us" bento grid: one feature tile with years of service plus the highlights. */
@Component({
  selector: 'app-why-us-section',
  imports: [RouterLink, ButtonDirective, RevealDirective, IconComponent, SectionHeaderComponent],
  templateUrl: './why-us-section.component.html',
  styleUrl: './why-us-section.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WhyUsSectionComponent {
  readonly section = input.required<HomeSection>();
  readonly highlights = input.required<Highlight[]>();
  readonly foundedYear = input<number | undefined>(undefined);

  protected readonly years = computed(() => {
    const founded = this.foundedYear();
    return founded ? new Date().getFullYear() - founded : null;
  });
}
