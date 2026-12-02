import { DoctorView } from '@core/content/directory.service';
import { Gender, Weekday } from '@core/models/content.models';

export type DoctorSort = 'recommended' | 'experience' | 'name';

/** Every filter on the doctor directory. Empty string = "any". */
export interface DoctorFilters {
  q: string;
  speciality: string;
  branch: string;
  gender: Gender | '';
  language: string;
  day: Weekday | '';
  sort: DoctorSort;
}

export const EMPTY_FILTERS: DoctorFilters = {
  q: '',
  speciality: '',
  branch: '',
  gender: '',
  language: '',
  day: '',
  sort: 'recommended',
};

export const WEEKDAYS: { value: Weekday; label: string }[] = [
  { value: 'mon', label: 'Mon' },
  { value: 'tue', label: 'Tue' },
  { value: 'wed', label: 'Wed' },
  { value: 'thu', label: 'Thu' },
  { value: 'fri', label: 'Fri' },
  { value: 'sat', label: 'Sat' },
  { value: 'sun', label: 'Sun' },
];

/** Words a visitor might type that should find this doctor. */
function searchText(doctor: DoctorView): string {
  return [
    doctor.name,
    doctor.designation,
    ...doctor.expertise,
    ...doctor.qualifications,
    ...doctor.specialityList.map((s) => s.name),
    ...doctor.cities,
  ]
    .join(' ')
    .toLowerCase();
}

/** Applies the filters and sort order. Pure function: easy to test and reuse. */
export function filterDoctors(doctors: DoctorView[], filters: DoctorFilters): DoctorView[] {
  const terms = filters.q.toLowerCase().split(/\s+/).filter(Boolean);

  const result = doctors.filter((doctor) => {
    if (filters.speciality && !doctor.specialities.includes(filters.speciality)) return false;
    if (filters.branch && !doctor.branches.includes(filters.branch)) return false;
    if (filters.gender && doctor.gender !== filters.gender) return false;
    if (filters.language && !doctor.languages.includes(filters.language)) return false;
    if (filters.day) {
      const available = doctor.schedule.some(
        (slot) =>
          slot.days.includes(filters.day as Weekday) &&
          (!filters.branch || slot.branch === filters.branch),
      );
      if (!available) return false;
    }
    if (terms.length) {
      const text = searchText(doctor);
      if (!terms.every((term) => text.includes(term))) return false;
    }
    return true;
  });

  switch (filters.sort) {
    case 'experience':
      return [...result].sort((a, b) => b.experienceYears - a.experienceYears);
    case 'name':
      return [...result].sort((a, b) =>
        a.name.replace(/^dr\.?\s*/i, '').localeCompare(b.name.replace(/^dr\.?\s*/i, '')),
      );
    default:
      return result; // repository order: featured, then most experienced
  }
}

/** Languages spoken by at least one doctor, alphabetically. */
export function languagesOf(doctors: DoctorView[]): string[] {
  return [...new Set(doctors.flatMap((d) => d.languages))].sort();
}

/** Number of active filters (search and sort excluded), for the "Filters (2)" badge. */
export function activeFilterCount(filters: DoctorFilters): number {
  return (['speciality', 'branch', 'gender', 'language', 'day'] as const).filter(
    (k) => !!filters[k],
  ).length;
}
