// Lower-case and strip accents so "resume" matches "résumé".
export const normalizeForSearch = (value: string) =>
  value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLocaleLowerCase();

/** True when every word of `query` appears somewhere in `fields`. An empty query matches everything. */
export function matchesQuery(query: string, fields: Array<string | undefined>): boolean {
  const terms = normalizeForSearch(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const haystack = normalizeForSearch(fields.filter(Boolean).join(' '));
  return terms.every((term) => haystack.includes(term));
}

// Chinese and Japanese have no spaces between words, so they are timed by characters.
const CHARS_PER_MINUTE: Record<string, number> = { zh: 400, ja: 400 };
const WORDS_PER_MINUTE = 220;

/** Estimated reading time in whole minutes (at least 1) for a post's paragraphs. */
export function readingMinutes(paragraphs: string[] | undefined, locale = 'en'): number {
  const text = Array.isArray(paragraphs) ? paragraphs.join(' ') : '';
  const lang = locale.split('-')[0];
  const minutes = CHARS_PER_MINUTE[lang]
    ? text.replace(/\s/g, '').length / CHARS_PER_MINUTE[lang]
    : text.split(/\s+/).filter(Boolean).length / WORDS_PER_MINUTE;
  return Math.max(1, Math.round(minutes));
}
