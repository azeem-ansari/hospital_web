import { EnvironmentProviders, Provider, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGateway, FormSubmission, SubmitResult } from '@core/forms/form-gateway';
import { provideTestContent } from './content.testing';
import { provideTestingDefaults } from './site-config.testing';

export interface Rendered<T> {
  fixture: ComponentFixture<T>;
  host: HTMLElement;
  /** Re-runs change detection and waits for async work (after a click or input). */
  settle: () => Promise<void>;
  /** All elements matching a selector. */
  all: <E extends Element = HTMLElement>(selector: string) => E[];
  /** Trimmed text of the first element matching a selector. */
  text: (selector: string) => string;
}

/**
 * Renders a component with the real site config and content (served from memory),
 * sets its inputs and waits until it is stable.
 *
 *   const { host, text } = await render(DoctorCardComponent, { doctor });
 */
export async function render<T>(
  component: Type<T>,
  inputs: Record<string, unknown> = {},
  providers: (Provider | EnvironmentProviders)[] = [],
): Promise<Rendered<T>> {
  TestBed.configureTestingModule({
    providers: [provideTestingDefaults(), provideTestContent(), ...providers],
  });
  const fixture = TestBed.createComponent(component);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  await fixture.whenStable();
  const host = fixture.nativeElement as HTMLElement;
  return {
    fixture,
    host,
    settle: async () => {
      // Let pending promises (e.g. a form submission) finish first.
      await new Promise((resolve) => setTimeout(resolve));
      fixture.detectChanges();
      await fixture.whenStable();
    },
    all: <E extends Element = HTMLElement>(selector: string) =>
      Array.from(host.querySelectorAll<E>(selector)),
    text: (selector: string) =>
      host.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim() ?? '',
  };
}

/** A FormGateway that records submissions instead of sending them. */
export class FakeFormGateway extends FormGateway {
  readonly sent: FormSubmission[] = [];
  fail = false;

  async submit(submission: FormSubmission): Promise<SubmitResult> {
    if (this.fail) throw new Error('offline');
    this.sent.push(submission);
    return { status: 'sent', reference: 'TEST-123456' };
  }
}

/** Provides a FakeFormGateway and returns it for assertions. */
export function provideFakeGateway(): { gateway: FakeFormGateway; provider: Provider } {
  const gateway = new FakeFormGateway();
  return { gateway, provider: { provide: FormGateway, useValue: gateway } };
}

/** Types into an input or textarea the way a user would. */
export function typeInto(element: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  element.value = value;
  element.dispatchEvent(new Event('input', { bubbles: true }));
  element.dispatchEvent(new Event('blur'));
}

/** Picks an option in a <select>. */
export function choose(select: HTMLSelectElement, value: string): void {
  select.value = value;
  select.dispatchEvent(new Event('change', { bubbles: true }));
}

/** Pretends time has passed so the forms' anti-spam timer allows a submission. */
export function skipSpamDelay(): void {
  const realNow = Date.now();
  vi.spyOn(Date, 'now').mockReturnValue(realNow + 10_000);
}
