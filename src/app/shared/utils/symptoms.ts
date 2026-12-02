import { Speciality } from '@core/models/content.models';

const normalise = (text: string) => text.toLowerCase().trim().replace(/\s+/g, ' ');

/**
 * Specialities that treat a symptom or condition, best matches first.
 * Matches the `symptoms` keywords, then condition names, then the speciality name.
 */
export function matchSpecialities(query: string, specialities: Speciality[]): Speciality[] {
  const q = normalise(query);
  if (q.length < 2) return [];

  const scored = specialities.map((speciality) => {
    let score = 0;
    for (const symptom of speciality.symptoms) {
      const s = normalise(symptom);
      if (s === q) score = Math.max(score, 3);
      else if (s.includes(q) || q.includes(s)) score = Math.max(score, 2);
    }
    if (!score && speciality.conditions.some((c) => normalise(c).includes(q))) score = 1.5;
    if (!score && normalise(speciality.name).includes(q)) score = 1;
    return { speciality, score };
  });

  return scored
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || (a.speciality.order ?? 99) - (b.speciality.order ?? 99))
    .map((entry) => entry.speciality);
}

/** The most common symptom keywords across all specialities, for quick-pick chips. */
export function commonSymptoms(specialities: Speciality[], limit = 10): string[] {
  const counts = new Map<string, number>();
  for (const speciality of specialities) {
    for (const symptom of speciality.symptoms) {
      const key = normalise(symptom);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([symptom]) => symptom);
}
