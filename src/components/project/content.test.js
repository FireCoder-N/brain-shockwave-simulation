import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { extractHeadings } from './headings.js';
import { sectionId } from './articles.js';
import { citationOrder } from './citations.js';
import { parseEntries } from '../../../scripts/lib/bibtex.mjs';
import en from '../../i18n/locales/en.json';

const ROOT = new URL('../../content/project/', import.meta.url);
/** @param {URL} dir @returns {string[]} */
const list = (dir) => readdirSync(dir);
const LANGS = list(ROOT);
const BIB_KEYS = new Set(
  parseEntries(
    readFileSync(new URL('../../../references/references.bib', import.meta.url), 'utf8'),
  ).map((e) => e.key),
);

/**
 * All articles of a language.
 * @param {string} lang
 * @returns {{ section: string, file: string, markdown: string }[]}
 */
function articles(lang) {
  const dir = new URL(`${lang}/`, ROOT);
  return list(dir).flatMap((section) =>
    list(new URL(`${section}/`, dir)).map((file) => ({
      section,
      file,
      markdown: readFileSync(new URL(`${section}/${file}`, dir), 'utf8'),
    })),
  );
}

describe('Project page content', () => {
  it('names every section folder in the translations', () => {
    const sections = new Set(articles('en').map((a) => sectionId(a.section)));
    for (const id of [...sections, 'references']) {
      expect(en.project.sections).toHaveProperty(id);
    }
  });

  it.each(LANGS)(
    '%s: no two headings share an id (links and numbers would mix them up)',
    (lang) => {
      const ids = articles(lang).flatMap((a) => extractHeadings(a.markdown).map((h) => h.id));
      const sections = articles(lang).map((a) => sectionId(a.section));
      const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i || sections.includes(id));
      expect(duplicates).toEqual([]);
    },
  );

  it.each(LANGS)('%s: every in-page link points to a heading or a section', (lang) => {
    const all = articles(lang);
    const targets = new Set([
      ...all.flatMap((a) => extractHeadings(a.markdown).map((h) => h.id)),
      ...all.map((a) => sectionId(a.section)),
      'references',
    ]);
    for (const { file, markdown } of all) {
      for (const [, target] of markdown.matchAll(/\]\(#([^)\s]+)\)/g)) {
        expect(target.startsWith('ref-'), `${file}: cite with [@key], not #${target}`).toBe(false);
        expect(targets, `${file}: #${target}`).toContain(target);
      }
    }
  });

  it.each(LANGS)('%s: every citation is in references.bib', (lang) => {
    for (const { file, markdown } of articles(lang)) {
      for (const key of citationOrder([markdown])) {
        expect(BIB_KEYS, `${file}: [@${key}]`).toContain(key);
      }
    }
  });
});
