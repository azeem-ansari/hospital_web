import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { HeroSlide, Stat } from '@core/models/content.models';
import { ButtonDirective } from '@shared/directives/button.directive';
import { TelHrefPipe } from '@shared/pipes/contact-links.pipe';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { MediaComponent } from '@shared/ui/media/media.component';

const AUTOPLAY_MS = 7000;

interface TitleParts {
  before: string;
  highlight: string;
  after: string;
}

/** Split a title around its highlighted words: "Expert care, close to home" + "close to home". */
export function splitTitle(title: string, highlight?: string): TitleParts {
  const index = highlight ? title.indexOf(highlight) : -1;
  if (!highlight || index < 0) return { before: title, highlight: '', after: '' };
  return {
    before: title.slice(0, index),
    highlight,
    after: title.slice(index + highlight.length),
  };
}

/**
 * Homepage hero: rotating slides (auto-advance every 7 s, pauses on hover / focus
 * and for visitors who prefer reduced motion), swipe on touch, and floating
 * info cards over the picture.
 */
@Component({
  selector: 'app-hero-section',
  imports: [RouterLink, ButtonDirective, TelHrefPipe, IconComponent, MediaComponent],
  templateUrl: './hero-section.component.html',
  styleUrl: './hero-section.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroSectionComponent {
  readonly slides = input.required<HeroSlide[]>();
  readonly stats = input<Stat[]>([]);
  readonly emergencyPhone = input.required<string>();

  protected readonly active = signal(0);
  protected readonly paused = signal(false);
  private readonly hovering = signal(false);
  protected readonly titles = computed(() =>
    this.slides().map((slide) => splitTitle(slide.title, slide.highlight)),
  );
  protected readonly trust = computed(() => this.stats().slice(0, 3));
  private pointerStartX: number | null = null;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        this.paused.set(true);
      }
      const timer = setInterval(() => {
        if (!this.paused() && !this.hovering() && this.slides().length > 1) this.next();
      }, AUTOPLAY_MS);
      destroyRef.onDestroy(() => clearInterval(timer));
    });
  }

  protected go(index: number): void {
    const count = this.slides().length;
    this.active.set((index + count) % count);
  }

  protected next(): void {
    this.go(this.active() + 1);
  }

  protected previous(): void {
    this.go(this.active() - 1);
  }

  protected togglePause(): void {
    this.paused.update((paused) => !paused);
  }

  protected setHovering(value: boolean): void {
    this.hovering.set(value);
  }

  protected onPointerDown(event: PointerEvent): void {
    this.pointerStartX = event.clientX;
  }

  protected onPointerUp(event: PointerEvent): void {
    if (this.pointerStartX === null) return;
    const delta = event.clientX - this.pointerStartX;
    this.pointerStartX = null;
    if (Math.abs(delta) > 50) {
      if (delta < 0) this.next();
      else this.previous();
    }
  }
}
