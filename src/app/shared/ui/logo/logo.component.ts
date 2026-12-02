import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Brand logo. Shows the configured logo image when there is one,
 * otherwise a built-in mark in the brand colours plus the hospital name.
 */
@Component({
  selector: 'app-logo',
  templateUrl: './logo.component.html',
  styleUrl: './logo.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.logo--inverse]': 'inverse()' },
})
export class LogoComponent {
  readonly name = input.required<string>();
  readonly tagline = input<string>('');
  /** Image path from the config; empty means "use the built-in mark". */
  readonly src = input<string | undefined>('');
  /** White version for dark backgrounds. */
  readonly inverse = input(false);
}
