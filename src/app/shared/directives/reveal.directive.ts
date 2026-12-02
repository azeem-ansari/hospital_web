import {
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  inject,
  input,
  numberAttribute,
} from '@angular/core';

/**
 * Fades an element up when it scrolls into view.
 *
 *   <div appReveal [revealDelay]="100">…</div>
 *
 * Content is never hidden by default: only elements that start below the fold
 * are hidden (in the browser, after load), so prerendered HTML and visitors
 * without JavaScript always see everything. Respects "reduce motion".
 */
@Directive({ selector: '[appReveal]' })
export class RevealDirective {
  /** Delay in milliseconds, handy for staggering items in a grid. */
  readonly revealDelay = input(0, { transform: numberAttribute });

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const belowFold = element.getBoundingClientRect().top > window.innerHeight;
      if (reduceMotion || !belowFold || !('IntersectionObserver' in window)) {
        return;
      }

      element.style.setProperty('--reveal-delay', `${this.revealDelay()}ms`);
      element.classList.add('reveal-pending');

      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            element.classList.add('is-visible');
            observer.disconnect();
          }
        },
        { rootMargin: '0px 0px -10% 0px' },
      );
      observer.observe(element);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
