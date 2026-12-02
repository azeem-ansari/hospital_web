export type SearchKind = 'Doctor' | 'Speciality' | 'Location' | 'Package' | 'Article' | 'Page';

export interface SearchEntry {
  kind: SearchKind;
  title: string;
  subtitle: string;
  path: string;
  icon: string;
  /** Extra words that should find this entry (conditions, symptoms, expertise …). */
  keywords: string;
}

const normalise = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/^dr\.?\s+/, '');

/**
 * Ranks entries for a query. Every word must appear somewhere; titles that start
 * with the query rank highest, then title matches, then keyword-only matches.
 */
export function searchEntries(entries: SearchEntry[], query: string, limit = 8): SearchEntry[] {
  const q = normalise(query.trim());
  if (q.length < 2) return [];
  const words = q.split(/\s+/);

  return entries
    .map((entry) => {
      const title = normalise(entry.title);
      const haystack = `${title} ${normalise(entry.subtitle)} ${normalise(entry.keywords)}`;
      if (!words.every((w) => haystack.includes(w))) return null;
      const score = title.startsWith(q) ? 3 : words.every((w) => title.includes(w)) ? 2 : 1;
      return { entry, score };
    })
    .filter((r): r is { entry: SearchEntry; score: number } => r !== null)
    .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
    .slice(0, limit)
    .map((r) => r.entry);
}
