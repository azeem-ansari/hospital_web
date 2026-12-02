import { DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { SiteConfigService } from '@core/config/site-config.service';
import { ButtonDirective } from '@shared/directives/button.directive';
import { TelHrefPipe, WhatsappHrefPipe } from '@shared/pipes/contact-links.pipe';
import { LogoComponent } from '@shared/ui/logo/logo.component';
import { NavigationService } from '../navigation.service';

/** Slide-in menu for phones and tablets, opened from the header as a CDK dialog. */
@Component({
  selector: 'app-mobile-menu',
  imports: [
    RouterLink,
    RouterLinkActive,
    IconComponent,
    ButtonDirective,
    TelHrefPipe,
    WhatsappHrefPipe,
    LogoComponent,
  ],
  templateUrl: './mobile-menu.component.html',
  styleUrl: './mobile-menu.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MobileMenuComponent {
  private readonly dialogRef = inject(DialogRef);
  private readonly siteConfig = inject(SiteConfigService);

  protected readonly brand = this.siteConfig.brand;
  protected readonly contact = this.siteConfig.contact;
  protected readonly features = this.siteConfig.features;
  protected readonly menu = inject(NavigationService).mainMenu;

  protected close(): void {
    this.dialogRef.close();
  }
}
