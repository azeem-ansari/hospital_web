import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { choose, provideFakeGateway, render, skipSpamDelay, typeInto } from '@testing/render';
import { AppointmentPageComponent } from './appointment-page.component';

describe('AppointmentPageComponent', () => {
  beforeAll(() => {
    // jsdom has no scrolling.
    Element.prototype.scrollIntoView ??= () => undefined;
  });

  async function setup(inputs: Record<string, unknown> = {}) {
    const fake = provideFakeGateway();
    const rendered = await render(AppointmentPageComponent, inputs, [fake.provider]);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const button = (label: string) =>
      Array.from(rendered.host.querySelectorAll<HTMLButtonElement>('.booking__nav button')).find(
        (b) => b.textContent?.includes(label),
      )!;
    const summary = (term: string) =>
      Array.from(rendered.host.querySelectorAll('.booking__summary dl > div'))
        .find((row) => row.querySelector('dt')?.textContent === term)
        ?.querySelector('dd')
        ?.textContent?.trim();
    /** Picks the first open day and its first time slot. */
    const pickFirstSlot = async () => {
      rendered.host.querySelector<HTMLButtonElement>('.date-strip__day:not([disabled])')!.click();
      await rendered.settle();
      rendered.host.querySelector<HTMLButtonElement>('.slots .chip')!.click();
      await rendered.settle();
    };
    const fillDetails = async () => {
      const field = (name: string) =>
        rendered.host.querySelector<HTMLInputElement>(`[formcontrolname="${name}"]`)!;
      typeInto(field('name'), 'Asha Verma');
      typeInto(field('phone'), '9876543210');
      field('consent').click();
      await rendered.settle();
    };
    return {
      ...rendered,
      gateway: fake.gateway,
      navigate,
      button,
      summary,
      pickFirstSlot,
      fillDetails,
    };
  }

  it('starts at the location step with Continue disabled', async () => {
    const { text, all, button } = await setup();
    expect(all('.stepper__step')).toHaveLength(4);
    expect(text('.booking__title')).toBe('Where would you like to be seen?');
    expect(button('Continue').disabled).toBe(true);
    expect(all('.choice input[name="branch"]')).toHaveLength(5);
  });

  it('only offers specialities available at the chosen hospital', async () => {
    const { host, settle, button } = await setup();
    host.querySelector<HTMLInputElement>('input[value="gomti-nagar-lucknow"]')!.click();
    await settle();
    const options = Array.from(host.querySelectorAll<HTMLOptionElement>('select option')).slice(1);
    expect(options.length).toBeGreaterThan(0);
    expect(options.length).toBeLessThanOrEqual(9);
    choose(host.querySelector('select')!, options[0].value);
    await settle();
    expect(button('Continue').disabled).toBe(false);
  });

  it('pre-fills hospital and speciality from a doctor link and moves through the steps', async () => {
    const { text, summary, button, settle, navigate, pickFirstSlot } = await setup({
      doctor: 'dr-arvind-mehrotra',
    });
    expect(summary('Doctor')).toBe('Dr. Arvind Mehrotra');
    expect(summary('Speciality')).toBe('Cardiology & Cardiac Surgery');
    expect(summary('Hospital')).not.toBe('—');

    button('Continue').click();
    await settle();
    expect(navigate).toHaveBeenCalled();
    expect(text('.booking__title')).toBe('Choose your doctor');

    button('Continue').click();
    await settle();
    expect(text('.booking__title')).toBe('Pick a date and time');
    await pickFirstSlot();
    expect(summary('Date')).not.toBe('—');
    expect(summary('Time')).toMatch(/am|pm/);

    button('Continue').click();
    await settle();
    expect(text('.booking__title')).toBe('Who is the appointment for?');
  });

  it('never opens a step whose earlier answers are missing', async () => {
    const { text } = await setup({ step: '3' });
    expect(text('.booking__title')).toBe('Where would you like to be seen?');
  });

  it('shows validation messages instead of sending an incomplete form', async () => {
    const { host, settle, all, gateway, pickFirstSlot } = await setup({
      doctor: 'dr-arvind-mehrotra',
      step: '2',
    });
    await pickFirstSlot();
    const continueButton = Array.from(
      host.querySelectorAll<HTMLButtonElement>('.booking__nav button'),
    ).at(-1)!;
    continueButton.click();
    await settle();
    host.querySelector<HTMLFormElement>('#details-form')!.dispatchEvent(new Event('submit'));
    await settle();
    expect(all('.field__error').map((e) => e.textContent?.trim())).toEqual([
      "Please enter the patient's name.",
      'Enter a valid 10-digit mobile number.',
      'Please accept to continue.',
    ]);
    expect(gateway.sent).toHaveLength(0);
  });

  it('sends the booking and shows the reference', async () => {
    const { host, settle, text, gateway, button, pickFirstSlot, fillDetails } = await setup({
      doctor: 'dr-arvind-mehrotra',
      step: '2',
    });
    await pickFirstSlot();
    button('Continue').click();
    await settle();
    await fillDetails();
    skipSpamDelay();
    host.querySelector<HTMLFormElement>('#details-form')!.dispatchEvent(new Event('submit'));
    await settle();

    expect(gateway.sent).toHaveLength(1);
    const [sent] = gateway.sent;
    expect(sent.kind).toBe('appointment');
    expect(sent.subject).toBe('Appointment request — Cardiology & Cardiac Surgery');
    expect(sent.fields['Patient']).toBe('Asha Verma');
    expect(sent.fields['Doctor']).toBe('Dr. Arvind Mehrotra');
    expect(text('.confirm h2')).toBe('Request received');
    expect(text('.confirm')).toContain('TEST-123456');
  });

  it('keeps the form and explains when sending fails', async () => {
    const { host, settle, text, gateway, button, pickFirstSlot, fillDetails } = await setup({
      doctor: 'dr-arvind-mehrotra',
      step: '2',
    });
    gateway.fail = true;
    await pickFirstSlot();
    button('Continue').click();
    await settle();
    await fillDetails();
    skipSpamDelay();
    host.querySelector<HTMLFormElement>('#details-form')!.dispatchEvent(new Event('submit'));
    await settle();
    expect(text('[role="alert"]')).toContain('We could not send your request');
    expect(host.querySelector('#details-form')).not.toBeNull();
  });

  it('silently drops a submission sent faster than a person could type', async () => {
    const { host, settle, gateway, button, pickFirstSlot, fillDetails } = await setup({
      doctor: 'dr-arvind-mehrotra',
      step: '2',
    });
    await pickFirstSlot();
    button('Continue').click();
    await settle();
    await fillDetails();
    host.querySelector<HTMLFormElement>('#details-form')!.dispatchEvent(new Event('submit'));
    await settle();
    expect(gateway.sent).toHaveLength(0);
  });

  it('uses a shorter three-step flow for a health check-up package', async () => {
    const { all, text, host, settle, button, summary } = await setup({ package: 'heart-check' });
    expect(all('.stepper__step')).toHaveLength(3);
    expect(text('.booking__package')).toContain('Heart');
    expect(all('.choice input[name="branch"]')).toHaveLength(2); // only where it is offered
    expect(host.querySelector('.booking__speciality')).toBeNull();
    host.querySelector<HTMLInputElement>('input[value="sigra-varanasi"]')!.click();
    await settle();
    expect(summary('Package')).toContain('Heart');
    button('Continue').click();
    await settle();
    expect(text('.booking__title')).toBe('Pick a date and time');
  });
});
