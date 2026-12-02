import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Speciality } from '@core/models/content.models';
import { ButtonDirective } from '@shared/directives/button.directive';
import { TelHrefPipe } from '@shared/pipes/contact-links.pipe';
import { IconComponent } from '@shared/ui/icon/icon.component';
import { INDIAN_MOBILE } from '@shared/utils/validators';

/** Details carried from the quick form into the full booking wizard. */
export interface BookingPrefill {
  name: string;
  phone: string;
  speciality: string;
}

/** Closing call-to-action band with a short "start booking" form. */
@Component({
  selector: 'app-booking-cta-section',
  imports: [ReactiveFormsModule, ButtonDirective, TelHrefPipe, IconComponent],
  templateUrl: './booking-cta-section.component.html',
  styleUrl: './booking-cta-section.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookingCtaSectionComponent {
  readonly specialities = input.required<Speciality[]>();
  readonly phone = input.required<string>();
  readonly submitted = output<BookingPrefill>();

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.pattern(INDIAN_MOBILE)]],
    speciality: [''],
  });

  protected showError(control: 'name' | 'phone'): boolean {
    const field = this.form.controls[control];
    return field.invalid && (field.touched || field.dirty);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitted.emit(this.form.getRawValue());
  }
}
