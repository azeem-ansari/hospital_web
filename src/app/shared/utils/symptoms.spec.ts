import { Speciality } from '@core/models/content.models';
import { commonSymptoms, matchSpecialities } from './symptoms';

const speciality = (slug: string, symptoms: string[], conditions: string[] = [], order = 1) =>
  ({ slug, name: slug, symptoms, conditions, order }) as Speciality;

const cardiology = speciality('cardiology', ['chest pain', 'palpitations'], ['Heart attack'], 2);
const emergency = speciality('emergency', ['chest pain', 'accident'], [], 1);
const ortho = speciality('orthopaedics', ['knee pain', 'back pain'], ['Fractures'], 3);
const all = [cardiology, emergency, ortho];

describe('symptom matching', () => {
  it('ranks exact symptom matches first, then by order', () => {
    expect(matchSpecialities('Chest Pain', all).map((s) => s.slug)).toEqual([
      'emergency',
      'cardiology',
    ]);
  });

  it('matches partial words and condition names', () => {
    expect(matchSpecialities('knee', all).map((s) => s.slug)).toEqual(['orthopaedics']);
    expect(matchSpecialities('fracture', all).map((s) => s.slug)).toEqual(['orthopaedics']);
  });

  it('ignores very short queries', () => {
    expect(matchSpecialities('c', all)).toEqual([]);
  });

  it('lists the most common symptoms first', () => {
    expect(commonSymptoms(all, 2)).toEqual(['chest pain', 'accident']);
  });
});
