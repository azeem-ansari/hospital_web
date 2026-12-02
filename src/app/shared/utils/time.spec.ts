import { formatDays, formatTime, weekdayOf } from './time';

describe('time helpers', () => {
  it('formats 24-hour times', () => {
    expect(formatTime('09:00')).toBe('9 am');
    expect(formatTime('14:30')).toBe('2:30 pm');
    expect(formatTime('12:00')).toBe('12 pm');
    expect(formatTime('00:15')).toBe('12:15 am');
  });

  it('collapses consecutive days into ranges', () => {
    expect(formatDays(['mon', 'tue', 'wed', 'fri'])).toBe('Mon – Wed, Fri');
    expect(formatDays(['sat', 'mon'])).toBe('Mon, Sat');
    expect(formatDays(['mon', 'tue'])).toBe('Mon, Tue');
    expect(formatDays(['mon', 'tue', 'wed', 'thu', 'fri', 'sat'])).toBe('Mon – Sat');
  });

  it('maps dates to weekday keys', () => {
    expect(weekdayOf(new Date(2026, 11, 7))).toBe('mon'); // 7 Dec 2026 is a Monday
    expect(weekdayOf(new Date(2026, 11, 13))).toBe('sun');
  });
});
