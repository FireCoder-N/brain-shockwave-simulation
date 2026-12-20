import { plain } from '../../../scripts/lib/bibtex.mjs';

/**
 * Reference list entries in the style of the team's medical text (Vancouver):
 *
 *   Martland HS. Punch drunk. JAMA. 1928;91(15):1103–1107.
 *   Patricios JS, Schneider KJ, Dvorak J, et al. Consensus statement … Br J Sports Med. 2023;…
 *
 * Up to six authors are listed; with more, the first three and "et al.". The journal is the
 * entry's `shortjournal` (abbreviation) if present, else `journal`.
 */

/**
 * One author as "Surname Initials": "Martland, Harrison S." → "Martland HS".
 * Corporate authors, written in double braces in BibTeX, stay as they are.
 * @param {string} name  One BibTeX name, braces included.
 */
export function vancouverName(name) {
  const trimmed = name.trim();
  if (/^\{.*\}$/.test(trimmed)) return plain(trimmed);
  const text = plain(trimmed);
  const [surname, given = ''] = text.includes(',')
    ? text.split(/,\s*/)
    : [text.split(' ').at(-1) ?? '', text.split(' ').slice(0, -1).join(' ')];
  const initials = given
    .split(/[\s.-]+/)
    .filter(Boolean)
    .map((part) => part[0].toUpperCase())
    .join('');
  return initials ? `${surname} ${initials}` : surname;
}

/**
 * The author list: all of up to six, else the first three and "et al.".
 * @param {string | undefined} field  BibTeX author field.
 */
export function vancouverAuthors(field) {
  if (!field) return '';
  const names = field
    .split(/\s+and\s+/)
    .filter((n) => n.trim())
    .map(vancouverName);
  return names.length > 6 ? `${names.slice(0, 3).join(', ')}, et al` : names.join(', ');
}

/** "Title." without doubling a final "?" or "!". @param {string} s */
const sentence = (s) => (/[.?!]$/.test(s) ? s : `${s}.`);

/**
 * The text of one entry (without its number and DOI, which the list adds as a link).
 * @param {Record<string, string>} fields  BibTeX fields.
 */
export function vancouverReference(fields) {
  const f = (/** @type {string} */ name) => plain(fields[name]);
  const parts = [sentence(vancouverAuthors(fields.author)), sentence(f('title'))];
  const journal = f('shortjournal') || f('journal');
  if (journal) {
    const issue = f('number') ? `(${f('number')})` : '';
    const volume = f('volume') ? `;${f('volume')}${issue}` : '';
    const pages = f('pages') ? `:${f('pages')}` : '';
    parts.push(sentence(journal), `${f('year')}${volume}${pages}.`);
  } else {
    if (f('howpublished')) parts.push(sentence(f('howpublished')));
    parts.push(`${f('year')}.`);
  }
  return parts.join(' ');
}
