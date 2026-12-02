import { Doctor } from '@core/models/content.models';
import { availableWeekdays, groupSlots, slotsFor, upcomingDates } from './booking-logic';

const doctor = {
  slug: 'a',
  schedule: [
    { branch: 'lucknow', days: ['mon', 'wed'], start: '10:00', end: '12:00' },
    { branch: 'kanpur', days: ['sat'], start: '16:00', end: '18:00' },
  ],
} as Doctor;
const other = {
  slug: 'b',
  schedule: [{ branch: 'lucknow', days: ['mon'], start: '11:00', end: '13:00' }],
} as Doctor;

describe('booking logic', () => {
  it('lists upcoming dates from today', () => {
    const dates = upcomingDates(new Date(2026, 11, 7), 3); // Mon 7 Dec 2026
    expect(dates.map((d) => d.iso)).toEqual(['2026-12-07', '2026-12-08', '2026-12-09']);
    expect(dates.map((d) => d.weekday)).toEqual(['mon', 'tue', 'wed']);
    expect(dates[0].dayNumber).toBe(7);
  });

  it('finds the weekdays a doctor is available at a branch', () => {
    expect([...availableWeekdays([doctor], 'lucknow')]).toEqual(['mon', 'wed']);
    expect([...availableWeekdays([doctor], 'kanpur')]).toEqual(['sat']);
    expect(availableWeekdays([doctor], '').size).toBe(3);
  });

  it('builds 30-minute slots and merges overlapping sessions', () => {
    expect(slotsFor([doctor], 'lucknow', 'mon')).toEqual(['10:00', '10:30', '11:00', '11:30']);
    expect(slotsFor([doctor, other], 'lucknow', 'mon')).toEqual([
      '10:00',
      '10:30',
      '11:00',
      '11:30',
      '12:00',
      '12:30',
    ]);
    expect(slotsFor([doctor], 'lucknow', 'tue')).toEqual([]);
  });

  it('skips times that have already passed today', () => {
    expect(slotsFor([doctor], 'lucknow', 'mon', 30, '11:05')).toEqual(['11:30']);
  });

  it('groups slots by part of day', () => {
    const groups = groupSlots(['09:00', '12:30', '17:00', '18:30']);
    expect(groups.map((g) => [g.label, g.slots.length])).toEqual([
      ['Morning', 1],
      ['Afternoon', 1],
      ['Evening', 2],
    ]);
    expect(groups[1].slots[0].label).toBe('12:30 pm');
  });
});
