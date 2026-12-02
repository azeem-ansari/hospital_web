import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  isDevMode,
  numberAttribute,
} from '@angular/core';
import { APP_ICONS } from '@core/icons/app-icons';

/**
 * Inline SVG icon from the curated Lucide set in core/icons/app-icons.ts.
 *
 *   <app-icon name="heart-pulse" />                       decorative (hidden from screen readers)
 *   <app-icon name="phone" size="18" label="Call us" />   meaningful (announced)
 */
@Component({
  selector: 'app-icon',
  templateUrl: './icon.component.html',
  styleUrl: './icon.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.aria-hidden]': 'label() ? null : "true"',
    '[attr.role]': 'label() ? "img" : null',
    '[attr.aria-label]': 'label() || null',
  },
})
export class IconComponent {
  readonly name = input.required<string>();
  readonly size = input(20, { transform: numberAttribute });
  readonly strokeWidth = input(1.75, { transform: numberAttribute });
  /** Accessible name. Leave empty for decorative icons next to text. */
  readonly label = input('');

  protected readonly nodes = computed(() => {
    const node = APP_ICONS[this.name()];
    if (!node && isDevMode()) {
      console.warn(`app-icon: unknown icon "${this.name()}". Add it to core/icons/app-icons.ts.`);
    }
    return node ?? [];
  });
}
