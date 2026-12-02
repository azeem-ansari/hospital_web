import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Testimonial } from '@core/models/content.models';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { initialsOf } from '@shared/utils/text';

/** Patient story card with star rating. */
@Component({
  selector: 'app-testimonial-card',
  imports: [IconComponent],
  template: `
    @let t = testimonial();
    <figure class="card testimonial-card">
      <div class="card__body">
        <app-icon class="testimonial-card__quote-mark" name="quote" size="36" />
        <div
          class="testimonial-card__stars"
          role="img"
          [attr.aria-label]="t.rating + ' out of 5 stars'"
        >
          @for (star of stars; track star) {
            <app-icon name="star" size="16" [class.is-on]="star <= t.rating" />
          }
        </div>
        <blockquote class="testimonial-card__quote">
          <p>{{ t.quote }}</p>
        </blockquote>
        <figcaption class="testimonial-card__author">
          <span class="testimonial-card__avatar" aria-hidden="true">{{ initials() }}</span>
          <span>
            <strong>{{ t.name }}</strong>
            <span class="testimonial-card__meta">
              {{ t.city }}
              @if (specialityName()) {
                · {{ specialityName() }}
              }
            </span>
          </span>
        </figcaption>
      </div>
    </figure>
  `,
  styleUrl: './testimonial-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestimonialCardComponent {
  readonly testimonial = input.required<Testimonial>();
  readonly specialityName = input('');
  protected readonly stars = [1, 2, 3, 4, 5];
  protected readonly initials = computed(() => initialsOf(this.testimonial().name));
}
