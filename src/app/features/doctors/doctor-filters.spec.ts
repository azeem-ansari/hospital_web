import { DoctorView } from '@core/content/directory.service';
import { Speciality } from '@core/models/content.models';
import { EMPTY_FILTERS, activeFilterCount, filterDoctors, languagesOf } from './doctor-filters';

const cardiology = { slug: 'cardiology', name: 'Cardiology' } as Speciality;
const ortho = { slug: 'orthopaedics', name: 'Orthopaedics' } as Speciality;

const doctors = [
  {
    slug: 'a',
    name: 'Dr. Zara Khan',
    gender: 'female',
    designation: 'Consultant',
    experienceYears: 10,
    languages: ['English', 'Urdu'],
    qualifications: ['MBBS'],
    expertise: ['Angioplasty'],
    specialities: ['cardiology'],
    specialityList: [cardiology],
    branches: ['lucknow'],
    cities: ['Lucknow'],
    schedule: [{ branch: 'lucknow', days: ['mon', 'wed'], start: '10:00', end: '14:00' }],
  },
  {
    slug: 'b',
    name: 'Dr. Amit Rao',
    gender: 'male',
    designation: 'Head',
    experienceYears: 25,
    languages: ['English', 'Hindi'],
    qualifications: ['MS'],
    expertise: ['Knee replacement'],
    specialities: ['orthopaedics'],
    specialityList: [ortho],
    branches: ['kanpur', 'lucknow'],
    cities: ['Kanpur', 'Lucknow'],
    schedule: [
      { branch: 'kanpur', days: ['mon'], start: '10:00', end: '14:00' },
      { branch: 'lucknow', days: ['sat'], start: '10:00', end: '13:00' },
    ],
  },
] as DoctorView[];

const slugs = (list: DoctorView[]) => list.map((d) => d.slug);

describe('filterDoctors', () => {
  it('returns everyone with no filters', () => {
    expect(slugs(filterDoctors(doctors, EMPTY_FILTERS))).toEqual(['a', 'b']);
  });

  it('filters by speciality, gender and language', () => {
    expect(slugs(filterDoctors(doctors, { ...EMPTY_FILTERS, speciality: 'orthopaedics' }))).toEqual(
      ['b'],
    );
    expect(slugs(filterDoctors(doctors, { ...EMPTY_FILTERS, gender: 'female' }))).toEqual(['a']);
    expect(slugs(filterDoctors(doctors, { ...EMPTY_FILTERS, language: 'Hindi' }))).toEqual(['b']);
  });

  it('checks the OPD day at the chosen branch only', () => {
    expect(slugs(filterDoctors(doctors, { ...EMPTY_FILTERS, day: 'sat' }))).toEqual(['b']);
    expect(
      slugs(filterDoctors(doctors, { ...EMPTY_FILTERS, day: 'sat', branch: 'kanpur' })),
    ).toEqual([]);
    expect(
      slugs(filterDoctors(doctors, { ...EMPTY_FILTERS, day: 'mon', branch: 'lucknow' })),
    ).toEqual(['a']);
  });

  it('searches name, expertise and speciality, all words must match', () => {
    expect(slugs(filterDoctors(doctors, { ...EMPTY_FILTERS, q: 'knee' }))).toEqual(['b']);
    expect(slugs(filterDoctors(doctors, { ...EMPTY_FILTERS, q: 'cardiology zara' }))).toEqual([
      'a',
    ]);
    expect(slugs(filterDoctors(doctors, { ...EMPTY_FILTERS, q: 'cardiology amit' }))).toEqual([]);
  });

  it('sorts by experience or by surname-insensitive name', () => {
    expect(slugs(filterDoctors(doctors, { ...EMPTY_FILTERS, sort: 'experience' }))).toEqual([
      'b',
      'a',
    ]);
    expect(slugs(filterDoctors(doctors, { ...EMPTY_FILTERS, sort: 'name' }))).toEqual(['b', 'a']);
  });

  it('lists languages and counts active filters', () => {
    expect(languagesOf(doctors)).toEqual(['English', 'Hindi', 'Urdu']);
    expect(activeFilterCount({ ...EMPTY_FILTERS, q: 'x', gender: 'male', day: 'mon' })).toBe(2);
  });
});
