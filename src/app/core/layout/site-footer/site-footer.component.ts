import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { SiteConfigService } from '@core/config/site-config.service';
import { SocialLinks } from '@core/models/site-config.model';
import { ButtonDirective } from '@shared/directives/button.directive';
import { TelHrefPipe } from '@shared/pipes/contact-links.pipe';
import { LogoComponent } from '@shared/ui/logo/logo.component';
import { NavigationService } from '../navigation.service';

const SOCIAL_LABELS: Record<keyof SocialLinks, string> = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  youtube: 'YouTube',
  linkedin: 'LinkedIn',
};

/** Site footer: call-to-action band, brand and contact column, link columns, legal bar. */
@Component({
  selector: 'app-site-footer',
  imports: [RouterLink, IconComponent, ButtonDirective, TelHrefPipe, LogoComponent],
  templateUrl: './site-footer.component.html',
  styleUrl: './site-footer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteFooterComponent {
  private readonly siteConfig = inject(SiteConfigService);
  private readonly navigation = inject(NavigationService);

  protected readonly brand = this.siteConfig.brand;
  protected readonly contact = this.siteConfig.contact;
  protected readonly columns = this.navigation.footerColumns;
  protected readonly legalLinks = this.navigation.legalLinks;
  protected readonly year = new Date().getFullYear();

  protected readonly socialLinks = computed(() =>
    (Object.entries(this.siteConfig.social()) as [keyof SocialLinks, string | undefined][])
      .filter(([, url]) => !!url)
      .map(([network, url]) => ({ network, url: url as string, label: SOCIAL_LABELS[network] })),
  );
}
