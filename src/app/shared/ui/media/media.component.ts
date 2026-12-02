import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, booleanAttribute, input } from '@angular/core';
import { ImageRef } from '@core/models/content.models';
import { IconComponent } from '../icon/icon.component';

export type MediaTone = 'primary' | 'secondary' | 'accent';

/**
 * A responsive picture with a fixed aspect ratio.
 * With an image: a fast, lazy-loaded, correctly sized photo (NgOptimizedImage).
 * Without one: brand-coloured artwork with an icon, so layouts look finished
 * before real photos are added.
 *
 *   <app-media [image]="doctor.photo" icon="stethoscope" ratio="4/5" sizes="(min-width: 1024px) 25vw, 50vw" />
 */
@Component({
  selector: 'app-media',
  imports: [NgOptimizedImage, IconComponent],
  templateUrl: './media.component.html',
  styleUrl: './media.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.aspect-ratio]': 'ratio()',
    '[class]': '"media media--" + tone()',
  },
})
export class MediaComponent {
  readonly image = input<ImageRef | null | undefined>(null);
  /** Icon for the artwork shown when there is no image. */
  readonly icon = input('heart-pulse');
  /** Letters shown instead of the icon (e.g. a doctor's initials) when there is no image. */
  readonly initials = input('');
  /** CSS aspect ratio, e.g. "16/9", "4/3", "1". */
  readonly ratio = input('16/9');
  /** How wide the image is on screen, so the browser picks the right file. */
  readonly sizes = input('100vw');
  /** Load immediately (use only for the main image at the top of a page). */
  readonly priority = input(false, { transform: booleanAttribute });
  readonly tone = input<MediaTone>('primary');
}
