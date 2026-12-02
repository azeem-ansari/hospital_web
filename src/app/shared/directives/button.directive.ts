import { Directive, booleanAttribute, computed, input } from '@angular/core';

export type ButtonVariant =
  'primary' | 'accent' | 'secondary' | 'outline' | 'ghost' | 'white' | 'glass';
export type ButtonSize = 'sm' | 'md' | 'lg';

/**
 * Turns a native <button> or <a> into a styled button (styles in src/styles/_buttons.scss).
 *
 *   <a appButton routerLink="/appointment" size="lg">Book appointment</a>
 *   <button appButton variant="outline" type="button">Cancel</button>
 */
@Directive({
  selector: 'a[appButton], button[appButton]',
  host: { '[class]': 'classes()' },
})
export class ButtonDirective {
  readonly variant = input<ButtonVariant>('primary');
  readonly size = input<ButtonSize>('md');
  readonly block = input(false, { transform: booleanAttribute });
  /** Square button holding only an icon (give it an aria-label). */
  readonly iconOnly = input(false, { transform: booleanAttribute });

  protected readonly classes = computed(() =>
    [
      'btn',
      `btn--${this.variant()}`,
      this.size() !== 'md' ? `btn--${this.size()}` : '',
      this.block() ? 'btn--block' : '',
      this.iconOnly() ? 'btn--icon' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );
}
