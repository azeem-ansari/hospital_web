import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SiteConfigService } from '@core/config/site-config.service';
import { SiteConfig } from '@core/models/site-config.model';
import { provideTestingDefaults, testSiteConfig } from '@testing/site-config.testing';
import { FormGateway, FormSubmission } from './form-gateway';
import { EmailLinkFormGateway, WhatsAppFormGateway, Web3FormsGateway } from './form-gateways';
import { provideFormGateway } from './provide-form-gateway';

const submission: FormSubmission = {
  kind: 'enquiry',
  subject: 'Website enquiry',
  fields: { Name: 'Asha', Mobile: '9876543210', Email: '' },
};

function setup(forms: Partial<SiteConfig['forms']> = {}) {
  const config = structuredClone(testSiteConfig);
  config.forms = { ...config.forms, ...forms };
  TestBed.configureTestingModule({
    providers: [
      provideTestingDefaults(config),
      provideHttpClient(),
      provideHttpClientTesting(),
      ...provideFormGateway(),
    ],
  });
  TestBed.inject(SiteConfigService).use(config);
  const opened: string[] = [];
  vi.spyOn(window, 'open').mockImplementation((url) => {
    opened.push(String(url));
    return null;
  });
  return { opened, config };
}

describe('form gateways', () => {
  afterEach(() => vi.restoreAllMocks());

  it('WhatsApp: opens wa.me with the formatted message and returns a hand-off', async () => {
    const { opened, config } = setup({ provider: 'whatsapp' });
    const result = await TestBed.inject(FormGateway).submit(submission);
    expect(TestBed.inject(FormGateway)).toBeInstanceOf(WhatsAppFormGateway);
    expect(result.status).toBe('handoff');
    expect(result.reference).toMatch(/^ENQ-/);
    expect(opened[0]).toBe(result.link);
    expect(opened[0]).toContain(`https://wa.me/${config.contact.whatsapp}?text=`);
    const text = decodeURIComponent(opened[0].split('text=')[1]);
    expect(text).toContain('Name: Asha');
    expect(text).not.toContain('Email:');
  });

  it('email link: opens a pre-filled email to the configured inbox', async () => {
    const { opened } = setup({ provider: 'email-link', email: 'desk@example.com' });
    expect(TestBed.inject(FormGateway)).toBeInstanceOf(EmailLinkFormGateway);
    const result = await TestBed.inject(FormGateway).submit(submission);
    expect(result.status).toBe('handoff');
    expect(opened[0]).toMatch(/^mailto:desk@example\.com\?subject=Website%20enquiry%20\(ENQ-/);
  });

  it('Web3Forms: posts the fields with the access key and reports success', async () => {
    setup({ provider: 'web3forms', web3formsAccessKey: 'public-key' });
    const gateway = TestBed.inject(FormGateway);
    expect(gateway).toBeInstanceOf(Web3FormsGateway);
    const pending = gateway.submit(submission);
    const req = TestBed.inject(HttpTestingController).expectOne('https://api.web3forms.com/submit');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toMatchObject({ access_key: 'public-key', Name: 'Asha' });
    req.flush({ success: true, message: 'ok' });
    expect((await pending).status).toBe('sent');
  });

  it('Web3Forms: turns a service rejection into an error', async () => {
    setup({ provider: 'web3forms', web3formsAccessKey: 'public-key' });
    const pending = TestBed.inject(FormGateway).submit(submission);
    TestBed.inject(HttpTestingController)
      .expectOne('https://api.web3forms.com/submit')
      .flush({ success: false, message: 'Invalid key' });
    await expect(pending).rejects.toThrow('Invalid key');
  });

  it('falls back to WhatsApp when Web3Forms has no access key', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    setup({ provider: 'web3forms', web3formsAccessKey: '' });
    expect(TestBed.inject(FormGateway)).toBeInstanceOf(WhatsAppFormGateway);
  });
});
