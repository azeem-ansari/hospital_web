import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { ThemeService } from '@core/config/theme.service';
import { ButtonDirective, ButtonVariant } from '@shared/directives/button.directive';
import { AccordionComponent } from '@shared/ui/accordion/accordion.component';
import { CarouselComponent } from '@shared/ui/carousel/carousel.component';
import { SectionHeaderComponent } from '@shared/ui/section-header/section-header.component';
import { TabComponent, TabsComponent } from '@shared/ui/tabs/tabs.component';

/**
 * Living style guide at /dev/ui (development builds only).
 * Shows every shared UI piece so designers and developers can check them in
 * light and dark mode after changing tokens or components.
 */
@Component({
  selector: 'app-ui-showcase-page',
  imports: [
    IconComponent,
    ButtonDirective,
    AccordionComponent,
    CarouselComponent,
    SectionHeaderComponent,
    TabsComponent,
    TabComponent,
  ],
  templateUrl: './ui-showcase-page.component.html',
  styleUrl: './ui-showcase-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiShowcasePageComponent {
  protected readonly theme = inject(ThemeService);

  protected readonly swatches = [
    'primary-50',
    'primary-100',
    'primary-200',
    'primary-300',
    'primary-500',
    'primary-600',
    'primary-700',
    'secondary-500',
    'secondary-900',
    'accent-100',
    'accent-500',
    'surface-muted',
    'border',
    'text',
    'text-muted',
  ];
  protected readonly variants: ButtonVariant[] = [
    'primary',
    'accent',
    'secondary',
    'outline',
    'ghost',
  ];
  protected readonly slides = Array.from({ length: 8 }, (_, i) => i + 1);
  protected readonly faqs = [
    {
      title: 'Do I need an appointment for the OPD?',
      body: 'Walk-ins are welcome, but booking ahead shortens your wait.',
    },
    {
      title: 'Which insurance providers do you accept?',
      body: 'Most major insurers and TPAs. Call the front desk to confirm yours.',
    },
    {
      title: 'Is parking available?',
      body: 'Yes, free visitor parking is available at every hospital.',
    },
  ];
}
