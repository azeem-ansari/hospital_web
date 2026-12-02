import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { SiteConfigService } from '@core/config/site-config.service';
import { ContentRepository } from '@core/content/content.repository';
import { SeoService } from '@core/seo/seo.service';
import { ButtonDirective } from '@shared/directives/button.directive';
import { CountUpDirective } from '@shared/directives/count-up.directive';
import { RevealDirective } from '@shared/directives/reveal.directive';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { MediaComponent } from '@shared/ui/media/media.component';
import { PageHeroComponent } from '@shared/ui/page-hero/page-hero.component';
import { SectionHeaderComponent } from '@shared/ui/section-header/section-header.component';
import { initialsOf } from '@shared/utils/text';

/** About us: story, mission and values, milestones, leadership and accreditations. */
@Component({
  selector: 'app-about-page',
  imports: [
    RouterLink,
    ButtonDirective,
    CountUpDirective,
    RevealDirective,
    IconComponent,
    MediaComponent,
    PageHeroComponent,
    SectionHeaderComponent,
  ],
  templateUrl: './about-page.component.html',
  styleUrl: './about-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutPageComponent {
  private readonly content = inject(ContentRepository);
  protected readonly brand = inject(SiteConfigService).brand;
  protected readonly about = toSignal(this.content.getAboutContent());
  private readonly home = toSignal(this.content.getHomeContent());
  protected readonly stats = computed(() => this.home()?.stats ?? []);
  protected readonly initials = initialsOf;

  constructor() {
    const brand = this.brand();
    inject(SeoService).update({
      title: 'About us',
      description: `The story, mission and people behind ${brand.name}: ${brand.tagline.toLowerCase()}.`,
      breadcrumbs: [
        { label: 'Home', path: '/' },
        { label: 'About us', path: '/about' },
      ],
    });
  }
}
