import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TelHrefPipe } from '@shared/pipes/contact-links.pipe';
import { IconComponent } from '@shared/ui/icon/icon.component';

/** Four big shortcut tiles that overlap the bottom of the hero. */
@Component({
  selector: 'app-quick-actions-section',
  imports: [RouterLink, TelHrefPipe, IconComponent],
  templateUrl: './quick-actions-section.component.html',
  styleUrl: './quick-actions-section.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuickActionsSectionComponent {
  readonly emergencyPhone = input.required<string>();

  protected readonly tiles = [
    {
      icon: 'calendar-check',
      title: 'Book appointment',
      text: 'Pick a doctor, date and time',
      path: '/appointment',
    },
    {
      icon: 'user-round-search',
      title: 'Find a doctor',
      text: 'Search by name or speciality',
      path: '/doctors',
    },
    {
      icon: 'shield-check',
      title: 'Health check-ups',
      text: 'Packages from ₹999',
      path: '/packages',
    },
  ];
}
