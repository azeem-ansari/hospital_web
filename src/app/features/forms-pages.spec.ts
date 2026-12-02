import { provideFakeGateway, render, skipSpamDelay, typeInto } from '@testing/render';
import { CareersPageComponent } from './careers/careers-page.component';
import { ContactPageComponent } from './contact/contact-page.component';

function field<E extends HTMLElement = HTMLInputElement>(host: HTMLElement, name: string): E {
  return host.querySelector<E>(`[formcontrolname="${name}"]`)!;
}

function submit(host: HTMLElement): void {
  host.querySelector('form')!.dispatchEvent(new Event('submit'));
}

describe('ContactPageComponent', () => {
  async function setup() {
    const fake = provideFakeGateway();
    const rendered = await render(ContactPageComponent, {}, [fake.provider]);
    const fill = async () => {
      typeInto(field(rendered.host, 'name'), 'Rahul Singh');
      typeInto(field(rendered.host, 'phone'), '9876543210');
      typeInto(field<HTMLTextAreaElement>(rendered.host, 'message'), 'Do you accept my insurance?');
      field(rendered.host, 'consent').click();
      await rendered.settle();
    };
    return { ...rendered, gateway: fake.gateway, fill };
  }

  it('shows emergency, appointment, WhatsApp and email contacts', async () => {
    const { all } = await setup();
    const hrefs = all<HTMLAnchorElement>('.contact__quick a').map((a) => a.getAttribute('href'));
    expect(hrefs[0]).toBe('tel:+910000010800');
    expect(hrefs.some((h) => h?.startsWith('https://wa.me/'))).toBe(true);
    expect(hrefs.some((h) => h?.startsWith('mailto:'))).toBe(true);
  });

  it('lists every location', async () => {
    const { all } = await setup();
    expect(all('.contact__list li')).toHaveLength(5);
  });

  it('shows errors for required fields', async () => {
    const { host, settle, all, gateway } = await setup();
    submit(host);
    await settle();
    expect(all('.field__error').map((e) => e.textContent?.trim())).toEqual([
      'Please enter your name.',
      'Enter a valid 10-digit mobile number.',
      'Please write at least a short message.',
      'Please accept to continue.',
    ]);
    expect(gateway.sent).toHaveLength(0);
  });

  it('sends the enquiry with the chosen location', async () => {
    const { host, settle, text, gateway, fill } = await setup();
    await fill();
    const branch = field<HTMLSelectElement>(host, 'branch');
    branch.value = branch.options[1].value;
    branch.dispatchEvent(new Event('change'));
    skipSpamDelay();
    submit(host);
    await settle();
    expect(gateway.sent).toHaveLength(1);
    expect(gateway.sent[0].subject).toBe('Website enquiry — General enquiry');
    expect(gateway.sent[0].fields['Location']).not.toBe('');
    expect(text('.contact__done')).toContain('TEST-123456');
  });

  it('shows an error when sending fails', async () => {
    const { host, settle, text, gateway, fill } = await setup();
    gateway.fail = true;
    await fill();
    skipSpamDelay();
    submit(host);
    await settle();
    expect(text('[role="alert"]')).toBe(
      'Your message could not be sent. Please try again or call us.',
    );
  });
});

describe('CareersPageComponent', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView ??= () => undefined;
  });

  async function setup() {
    const fake = provideFakeGateway();
    const rendered = await render(CareersPageComponent, {}, [fake.provider]);
    return { ...rendered, gateway: fake.gateway };
  }

  it('lists open roles and filters them by department', async () => {
    const { all, host, settle } = await setup();
    expect(all('.job')).toHaveLength(5);
    const allied = Array.from(
      host.querySelectorAll<HTMLButtonElement>('.jobs__filters .chip'),
    ).find((c) => c.textContent?.trim() === 'Allied health')!;
    allied.click();
    await settle();
    expect(all('.job__title').map((t) => t.textContent?.trim())).toEqual([
      'Physiotherapist',
      'Laboratory Technician',
    ]);
  });

  it('"Apply for this role" fills in the role', async () => {
    const { host, settle } = await setup();
    host.querySelector<HTMLButtonElement>('.job__footer button')!.click();
    await settle();
    expect(field<HTMLSelectElement>(host, 'role').value).toBe('Staff Nurse — ICU');
  });

  it('requires a role, name, mobile and email, and checks the CV link', async () => {
    const { host, settle, all, gateway } = await setup();
    typeInto(field(host, 'cvLink'), 'my cv');
    submit(host);
    await settle();
    expect(all('.field__error').map((e) => e.textContent?.trim())).toEqual([
      'Please choose a role.',
      'Please enter your name.',
      'Enter a valid 10-digit mobile number.',
      'Enter a valid email address.',
      'Paste a full link starting with https://',
    ]);
    expect(gateway.sent).toHaveLength(0);
  });

  it('sends the application', async () => {
    const { host, settle, text, gateway } = await setup();
    host.querySelector<HTMLButtonElement>('.job__footer button')!.click();
    typeInto(field(host, 'name'), 'Neha Gupta');
    typeInto(field(host, 'phone'), '9876543210');
    typeInto(field(host, 'email'), 'neha@example.com');
    typeInto(field(host, 'cvLink'), 'https://example.com/cv.pdf');
    await settle();
    skipSpamDelay();
    submit(host);
    await settle();
    expect(gateway.sent[0].subject).toBe('Job application — Staff Nurse — ICU');
    expect(gateway.sent[0].fields['CV link']).toBe('https://example.com/cv.pdf');
    expect(text('.apply__done')).toContain('TEST-123456');
  });
});
