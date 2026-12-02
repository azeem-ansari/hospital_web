import { FormGuard } from './form-guard';
import { createReference, formatSubmission } from './form-gateway';

describe('form helpers', () => {
  it('formats a submission as readable text, skipping empty fields', () => {
    const text = formatSubmission(
      {
        kind: 'appointment',
        subject: 'Appointment request',
        fields: { Patient: 'Asha', Email: '', Phone: '9876500000' },
      },
      'APT-ABC123',
    );
    expect(text).toBe(
      'Appointment request\nReference: APT-ABC123\n\nPatient: Asha\nPhone: 9876500000',
    );
  });

  it('creates readable references with a prefix per form kind', () => {
    expect(createReference('appointment')).toMatch(/^APT-[A-Z2-9]{6}$/);
    expect(createReference('enquiry')).toMatch(/^ENQ-/);
  });

  it('flags honeypot values and instant submissions as bots', () => {
    vi.useFakeTimers();
    const guard = new FormGuard(3000);
    expect(guard.isLikelyBot('')).toBe(true); // too fast
    vi.advanceTimersByTime(3500);
    expect(guard.isLikelyBot('')).toBe(false);
    expect(guard.isLikelyBot('http://spam')).toBe(true);
    vi.useRealTimers();
  });
});
