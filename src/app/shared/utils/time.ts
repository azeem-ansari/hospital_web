import { Weekday } from '@core/models/content.models';

const DAY_ORDER: Weekday[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const DAY_LABELS: Record<Weekday, string> = {
  mon: 'Mon',
  tue: 'Tue',
  wed: 'Wed',
  thu: 'Thu',
  fri: 'Fri',
  sat: 'Sat',
  sun: 'Sun',
};

/** "14:30" → "2:30 pm". */
export function formatTime(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const suffix = h >= 12 ? 'pm' : 'am';
  const hour = h % 12 || 12;
  return m ? `${hour}:${String(m).padStart(2, '0')} ${suffix}` : `${hour} ${suffix}`;
}

/** ["mon","tue","wed","fri"] → "Mon – Wed, Fri" (consecutive days become ranges). */
export function formatDays(days: Weekday[]): string {
  const sorted = DAY_ORDER.filter((d) => days.includes(d));
  const groups: Weekday[][] = [];
  for (const day of sorted) {
    const last = groups[groups.length - 1];
    if (last && DAY_ORDER.indexOf(day) === DAY_ORDER.indexOf(last[last.length - 1]) + 1) {
      last.push(day);
    } else {
      groups.push([day]);
    }
  }
  return groups
    .map((g) =>
      g.length > 2
        ? `${DAY_LABELS[g[0]]} – ${DAY_LABELS[g[g.length - 1]]}`
        : g.map((d) => DAY_LABELS[d]).join(', '),
    )
    .join(', ');
}

export function dayLabel(day: Weekday): string {
  return DAY_LABELS[day];
}

/** Weekday key for a date, e.g. a Monday → "mon". */
export function weekdayOf(date: Date): Weekday {
  return DAY_ORDER[(date.getDay() + 6) % 7];
}
