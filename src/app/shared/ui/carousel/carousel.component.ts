import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { IconComponent } from '@shared/ui/icon/icon.component';

/**
 * Horizontal carousel built on native CSS scroll-snap: swipe on touch, arrow keys
 * when focused, prev / next buttons on desktop. Each projected child is one slide.
 *
 *   <app-carousel label="Our doctors" slideWidth="clamp(260px, 28%, 320px)">
 *     @for (doctor of doctors(); track doctor.slug) { <app-doctor-card [doctor]="doctor" /> }
 *   </app-carousel>
 */
@Component({
  selector: 'app-carousel',
  imports: [IconComponent],
  templateUrl: './carousel.component.html',
  styleUrl: './carousel.component.scss',
  // Slide styles must reach projected children, so styles are global but BEM-scoped (.carousel__*).
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'carousel', '[style.--slide-width]': 'slideWidth()' },
})
export class CarouselComponent {
  /** Accessible name, e.g. "Patient stories". */
  readonly label = input.required<string>();
  /** CSS width of one slide. */
  readonly slideWidth = input('min(85%, 340px)');

  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  protected readonly canPrev = signal(false);
  protected readonly canNext = signal(true);
  private frame = 0;

  constructor() {
    afterNextRender(() => this.updateButtons());
  }

  protected scroll(direction: 1 | -1): void {
    const track = this.track().nativeElement;
    track.scrollBy({ left: direction * track.clientWidth * 0.85, behavior: 'smooth' });
  }

  protected onScroll(): void {
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => this.updateButtons());
  }

  private updateButtons(): void {
    const track = this.track().nativeElement;
    this.canPrev.set(track.scrollLeft > 4);
    this.canNext.set(track.scrollLeft + track.clientWidth < track.scrollWidth - 4);
  }
}
