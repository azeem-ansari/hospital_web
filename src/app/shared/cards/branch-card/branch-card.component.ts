import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Branch } from '@core/models/content.models';
import { ButtonDirective } from '@shared/directives/button.directive';
import { TelHrefPipe } from '@shared/pipes/contact-links.pipe';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { MediaComponent } from '@shared/ui/media/media.component';
import { directionsUrl } from '@shared/utils/text';

/** Hospital or clinic card with address, phone and directions. */
@Component({
  selector: 'app-branch-card',
  imports: [RouterLink, ButtonDirective, TelHrefPipe, IconComponent, MediaComponent],
  templateUrl: './branch-card.component.html',
  styleUrl: './branch-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BranchCardComponent {
  readonly branch = input.required<Branch>();

  protected readonly directions = computed(() =>
    directionsUrl(this.branch().coordinates.lat, this.branch().coordinates.lng),
  );
}
