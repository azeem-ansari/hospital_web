import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { ButtonDirective } from '@shared/directives/button.directive';

/** Friendly 404 page with the most useful next steps. */
@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink, IconComponent, ButtonDirective],
  templateUrl: './not-found-page.component.html',
  styleUrl: './not-found-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundPageComponent {
  protected readonly shortcuts = [
    { label: 'Find a doctor', path: '/doctors', icon: 'user-round-search' },
    { label: 'Specialities', path: '/specialities', icon: 'stethoscope' },
    { label: 'Book an appointment', path: '/appointment', icon: 'calendar-check' },
    { label: 'Contact us', path: '/contact', icon: 'phone' },
  ];
}
