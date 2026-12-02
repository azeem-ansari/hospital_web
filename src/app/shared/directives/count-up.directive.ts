import {
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  numberAttribute,
  signal,
} from '@angular/core';

const format = (value: number) => Math.round(value).toLocaleString('en-IN');

/**
 * Shows a number that counts up from zero when it scrolls into view.
 * The final number is rendered on the server, so it is correct without JavaScript.
 *
 *   <span [appCountUp]="950"></span>
 */
@Directive({
  selector: '[appCountUp]',
  host: { '[textContent]': 'display()' },
})
export class CountUpDirective {
  readonly appCountUp = input.required({ transform: numberAttribute });
  /** Animation length in milliseconds. */
  readonly duration = input(1600, { transform: numberAttribute });

  /** Current animated value; null means "show the final value". */
  private readonly current = signal<number | null>(null);
  protected readonly display = computed(() => format(this.current() ?? this.appCountUp()));

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    let frame = 0;

    afterNextRender(() => {
      const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const belowFold = element.getBoundingClientRect().top > window.innerHeight;
      // Only animate numbers the visitor has not seen yet.
      if (reduceMotion || !belowFold || !('IntersectionObserver' in window)) return;

      this.current.set(0);
      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          observer.disconnect();
          const target = this.appCountUp();
          const start = performance.now();
          const tick = (now: number) => {
            const progress = Math.min((now - start) / this.duration(), 1);
            this.current.set(target * (1 - Math.pow(1 - progress, 3)));
            if (progress < 1) {
              frame = requestAnimationFrame(tick);
            } else {
              this.current.set(null);
            }
          };
          frame = requestAnimationFrame(tick);
        },
        { threshold: 0.5 },
      );
      observer.observe(element);
      destroyRef.onDestroy(() => {
        observer.disconnect();
        cancelAnimationFrame(frame);
      });
    });
  }
}
