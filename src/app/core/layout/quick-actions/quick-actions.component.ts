import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { SiteConfigService } from '@core/config/site-config.service';
import { TelHrefPipe, WhatsappHrefPipe } from '@shared/pipes/contact-links.pipe';

/**
 * Always-visible quick actions.
 * Phones: a bottom bar with Call, WhatsApp, Book and Directions.
 * Desktop: a floating WhatsApp button (the header already has Book and phone numbers).
 */
@Component({
  selector: 'app-quick-actions',
  imports: [RouterLink, IconComponent, TelHrefPipe, WhatsappHrefPipe],
  templateUrl: './quick-actions.component.html',
  styleUrl: './quick-actions.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuickActionsComponent {
  private readonly siteConfig = inject(SiteConfigService);
  protected readonly contact = this.siteConfig.contact;
  protected readonly features = this.siteConfig.features;
  protected readonly whatsappMessage = computed(
    () => `Hello ${this.siteConfig.brand().shortName}, I would like help with an appointment.`,
  );
  protected readonly directionsUrl = computed(
    () =>
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(this.contact().address)}`,
  );
}
