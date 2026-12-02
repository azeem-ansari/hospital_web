import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { HomeSection, Speciality, Testimonial } from '@core/models/content.models';
import { TestimonialCardComponent } from '@shared/cards/testimonial-card/testimonial-card.component';
import { CarouselComponent } from '@shared/ui/carousel/carousel.component';
import { SectionHeaderComponent } from '@shared/ui/section-header/section-header.component';

/** Patient stories carousel. */
@Component({
  selector: 'app-testimonials-section',
  imports: [TestimonialCardComponent, CarouselComponent, SectionHeaderComponent],
  template: `
    @let s = section();
    <section class="section" aria-labelledby="testimonials-title">
      <div class="container">
        <app-section-header
          titleId="testimonials-title"
          [eyebrow]="s.eyebrow ?? ''"
          [title]="s.title ?? ''"
          [subtitle]="s.subtitle ?? ''"
        />
        <app-carousel label="Patient stories" slideWidth="clamp(280px, 32%, 400px)">
          @for (story of testimonials(); track story.id) {
            <app-testimonial-card
              [testimonial]="story"
              [specialityName]="specialityNames().get(story.speciality ?? '') ?? ''"
            />
          }
        </app-carousel>
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestimonialsSectionComponent {
  readonly section = input.required<HomeSection>();
  readonly testimonials = input.required<Testimonial[]>();
  readonly specialities = input<Speciality[]>([]);

  protected readonly specialityNames = computed(
    () => new Map(this.specialities().map((s) => [s.slug, s.name])),
  );
}
