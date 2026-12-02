import { SearchEntry, searchEntries } from './search-index';

const entry = (
  title: string,
  keywords = '',
  kind: SearchEntry['kind'] = 'Doctor',
): SearchEntry => ({
  kind,
  title,
  subtitle: '',
  path: '/',
  icon: 'search',
  keywords,
});

const entries = [
  entry('Dr. Arvind Mehrotra', 'cardiology angioplasty'),
  entry('Cardiology & Cardiac Surgery', 'chest pain heart attack', 'Speciality'),
  entry('Heart Check', 'ecg echo', 'Package'),
  entry('Dr. Meera Iyer', 'neurology migraine'),
];

describe('searchEntries', () => {
  it('ranks titles that start with the query first', () => {
    expect(searchEntries(entries, 'cardio').map((e) => e.title)).toEqual([
      'Cardiology & Cardiac Surgery',
      'Dr. Arvind Mehrotra',
    ]);
  });

  it('ignores the "Dr." title when matching names', () => {
    expect(searchEntries(entries, 'meera')[0].title).toBe('Dr. Meera Iyer');
  });

  it('needs every word to match', () => {
    expect(searchEntries(entries, 'heart attack').map((e) => e.title)).toEqual([
      'Cardiology & Cardiac Surgery',
    ]);
    expect(searchEntries(entries, 'heart migraine')).toEqual([]);
  });

  it('ignores one-letter queries and respects the limit', () => {
    expect(searchEntries(entries, 'a')).toEqual([]);
    expect(searchEntries(entries, 'heart')).toHaveLength(2);
    expect(searchEntries(entries, 'heart', 1)).toHaveLength(1);
  });
});
