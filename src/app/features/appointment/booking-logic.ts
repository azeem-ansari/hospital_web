import { Doctor, OpdSchedule, Weekday } from '@core/models/content.models';
import { formatTime, weekdayOf } from '@shared/utils/time';

export interface BookingDate {
  /** "YYYY-MM-DD" in local time. */
  iso: string;
  weekday: Weekday;
  dayNumber: number;
  /** e.g. "Mon" */
  dayLabel: string;
  /** e.g. "Dec" */
  monthLabel: string;
}

export interface SlotGroup {
  label: 'Morning' | 'Afternoon' | 'Evening';
  slots: { value: string; label: string }[];
}

const pad = (n: number) => String(n).padStart(2, '0');
export const toIsoDate = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toMinutes = (time: string) => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};
const toTime = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;

/** The next `count` days starting today. */
export function upcomingDates(from: Date, count: number): BookingDate[] {
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i);
    return {
      iso: toIsoDate(date),
      weekday: weekdayOf(date),
      dayNumber: date.getDate(),
      dayLabel: date.toLocaleDateString('en-IN', { weekday: 'short' }),
      monthLabel: date.toLocaleDateString('en-IN', { month: 'short' }),
    };
  });
}

/** OPD sessions of these doctors at one branch (all branches when branch is empty). */
function sessions(doctors: Doctor[], branch: string): OpdSchedule[] {
  return doctors.flatMap((d) => d.schedule).filter((s) => !branch || s.branch === branch);
}

/** Weekdays on which at least one of the doctors sees patients at the branch. */
export function availableWeekdays(doctors: Doctor[], branch: string): Set<Weekday> {
  return new Set(sessions(doctors, branch).flatMap((s) => s.days));
}

/**
 * Appointment start times for a day, every `stepMinutes`, across the doctors' sessions.
 * The last slot starts one step before a session ends. If `notBefore` is given
 * (booking for today), earlier times are left out.
 */
export function slotsFor(
  doctors: Doctor[],
  branch: string,
  weekday: Weekday,
  stepMinutes = 30,
  notBefore?: string,
): string[] {
  const earliest = notBefore ? toMinutes(notBefore) : 0;
  const times = new Set<number>();
  for (const session of sessions(doctors, branch)) {
    if (!session.days.includes(weekday)) continue;
    for (
      let t = toMinutes(session.start);
      t + stepMinutes <= toMinutes(session.end);
      t += stepMinutes
    ) {
      if (t >= earliest) times.add(t);
    }
  }
  return [...times].sort((a, b) => a - b).map(toTime);
}

/** Groups times into Morning (before 12), Afternoon (12–5 pm) and Evening (5 pm on). */
export function groupSlots(slots: string[]): SlotGroup[] {
  const groups: SlotGroup[] = [
    { label: 'Morning', slots: [] },
    { label: 'Afternoon', slots: [] },
    { label: 'Evening', slots: [] },
  ];
  for (const value of slots) {
    const minutes = toMinutes(value);
    const group = minutes < 12 * 60 ? groups[0] : minutes < 17 * 60 ? groups[1] : groups[2];
    group.slots.push({ value, label: formatTime(value) });
  }
  return groups.filter((g) => g.slots.length);
}

/** Default hours for check-up packages, which do not depend on a doctor. */
export const PACKAGE_SESSION: Omit<OpdSchedule, 'branch'> = {
  days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
  start: '08:00',
  end: '11:00',
};
