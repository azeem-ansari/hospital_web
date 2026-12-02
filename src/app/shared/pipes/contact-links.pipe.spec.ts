import { TelHrefPipe, WhatsappHrefPipe, toDialable } from './contact-links.pipe';

describe('contact link pipes', () => {
  it('strips spaces and punctuation but keeps the leading +', () => {
    expect(toDialable('+91 (00000) 10-800')).toBe('+910000010800');
    expect(toDialable('1800 123 456')).toBe('1800123456');
  });

  it('builds tel: links', () => {
    expect(new TelHrefPipe().transform('+91 00000 10800')).toBe('tel:+910000010800');
    expect(new TelHrefPipe().transform('')).toBe('');
  });

  it('builds WhatsApp links with an encoded message', () => {
    const pipe = new WhatsappHrefPipe();
    expect(pipe.transform('91 00000 20900')).toBe('https://wa.me/910000020900');
    expect(pipe.transform('910000020900', 'Hi there & hello')).toBe(
      'https://wa.me/910000020900?text=Hi%20there%20%26%20hello',
    );
  });
});
