import { directionsUrl, initialsOf, savingsPercent } from './text';

describe('text helpers', () => {
  it('builds initials without titles', () => {
    expect(initialsOf('Dr. Asha Verma')).toBe('AV');
    expect(initialsOf('Dr Ravi')).toBe('R');
    expect(initialsOf('Meera Lakshmi Iyer')).toBe('MI');
  });

  it('calculates savings', () => {
    expect(savingsPercent(2400, 999)).toBe(58);
    expect(savingsPercent(1000, 1000)).toBe(0);
    expect(savingsPercent(500, 900)).toBe(0);
  });

  it('builds directions links', () => {
    expect(directionsUrl(26.85, 80.94)).toBe(
      'https://www.google.com/maps/dir/?api=1&destination=26.85,80.94',
    );
  });
});
